"use server";

import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Ticket, {
  type ITicketHistoryEntry,
  type TicketPriority,
  type TicketStatus,
} from "@/models/Ticket";
import TicketMessage from "@/models/TicketMessage";
import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";
import { createNotification } from "@/utils/createNotification";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { escapeRegex } from "@/utils/sanitizeRegex";

const ticketInputSchema = z.object({
  subject: z.string().trim().min(3).max(160),
  category: z.string().trim().min(2).max(80),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  body: z.string().trim().min(1).max(5000),
});

const messageSchema = z.string().trim().min(1).max(5000);

export interface TicketActionState {
  success: boolean;
  message: string;
  ticketId?: string;
  actionId?: string | null;
}

const serialize = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

function createActionId(): string {
  return randomUUID();
}

async function getSessionUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  return {
    id: session.user.id,
    role: session.user.role,
  };
}

async function notifyAdmins(input: {
  type: "ticket_created" | "ticket_replied";
  title: string;
  message: string;
  ticketId: string;
  eventKey: string;
}) {
  const admins = await User_Shop.find({ role: "ADMIN" }).select("_id").lean();
  await Promise.all(
    admins.map((admin) =>
      createNotification({
        recipientId: admin._id.toString(),
        type: input.type,
        title: input.title,
        message: input.message,
        href: `/panel/tickets/${input.ticketId}`,
        entityType: "ticket",
        entityId: input.ticketId,
        eventKey: `${input.eventKey}:${admin._id.toString()}`,
      }),
    ),
  );
}

function createTicketNumber(): string {
  const suffix = Math.floor(100000 + Math.random() * 900000);
  return `TKT-${Date.now().toString(36).toUpperCase()}-${suffix}`;
}

export async function createTicket(
  _previousState: TicketActionState,
  formData: FormData,
): Promise<TicketActionState> {
  const actionId = createActionId();
  const user = await getSessionUser();
  if (!user)
    return {
      actionId,
      success: false,
      message: "لطفاً ابتدا وارد حساب کاربری شوید.",
    };

  const parsed = ticketInputSchema.safeParse({
    subject: String(formData.get("subject") ?? ""),
    category: String(formData.get("category") ?? ""),
    priority: String(formData.get("priority") ?? "normal"),
    body: String(formData.get("body") ?? ""),
  });

  if (!parsed.success) {
    return {
      actionId,
      success: false,
      message: "اطلاعات تیکت معتبر نیست.",
    };
  }

  await connectDB();

  const now = new Date();
  const ticket = await Ticket.create({
    ticketNumber: createTicketNumber(),
    userId: user.id,
    subject: parsed.data.subject,
    category: parsed.data.category,
    priority: parsed.data.priority,
    status: "open",
    lastMessageAt: now,
    lastMessageBy: "USER",
    history: [
      {
        action: "status_changed",
        from: null,
        to: "open",
        changedBy: user.id,
        changedAt: now,
      },
      {
        action: "priority_changed",
        from: null,
        to: parsed.data.priority,
        changedBy: user.id,
        changedAt: now,
      },
    ],
  });

  await TicketMessage.create({
    ticketId: ticket._id,
    senderId: user.id,
    senderRole: "USER",
    body: parsed.data.body,
  });

  await notifyAdmins({
    type: "ticket_created",
    title: "تیکت جدید دریافت شد",
    message: parsed.data.subject,
    ticketId: ticket._id.toString(),
    eventKey: `ticket-created:${ticket._id.toString()}`,
  });

  revalidatePath("/dashboard/tickets");
  revalidatePath("/panel/tickets");

  return {
    actionId,
    success: true,
    message: "تیکت شما با موفقیت ثبت شد.",
    ticketId: ticket._id.toString(),
  };
}

export async function sendTicketMessage(
  ticketId: string,
  body: string,
): Promise<TicketActionState> {
  const user = await getSessionUser();
  if (!user)
    return {
      success: false,
      message: "لطفاً ابتدا وارد حساب کاربری شوید.",
    };

  const parsedBody = messageSchema.safeParse(body);
  if (!parsedBody.success)
    return {
      success: false,
      message: "متن پیام معتبر نیست.",
    };

  await connectDB();
  const ticket = await Ticket.findById(ticketId)
    .select("userId status history")
    .lean();
  if (!ticket)
    return {
      success: false,
      message: "تیکت پیدا نشد.",
    };

  const isAdmin = user.role === "ADMIN";
  if (!isAdmin && ticket.userId.toString() !== user.id) {
    return {
      success: false,
      message: "شما به این تیکت دسترسی ندارید.",
    };
  }
  if (ticket.status === "closed") {
    return {
      success: false,
      message: "این تیکت بسته شده است.",
    };
  }

  const senderRole = isAdmin ? "ADMIN" : "USER";
  const ticketMessage = await TicketMessage.create({
    ticketId,
    senderId: user.id,
    senderRole,
    body: parsedBody.data,
  });

  const nextStatus = isAdmin ? "answered" : "open";
  const statusHistory =
    ticket.status === nextStatus
      ? []
      : [
          {
            action: "status_changed",
            from: ticket.status,
            to: nextStatus,
            changedBy: new mongoose.Types.ObjectId(user.id),
            changedAt: new Date(),
          },
        ];
  await Ticket.findByIdAndUpdate(ticketId, {
    $set: {
      status: nextStatus,
      lastMessageAt: new Date(),
      lastMessageBy: senderRole,
    },
    ...(statusHistory.length > 0
      ? { $push: { history: { $each: statusHistory } } }
      : {}),
  });
  if (isAdmin) revalidatePath(`/panel/tickets/${ticketId}`);

  if (isAdmin) {
    await createNotification({
      recipientId: ticket.userId.toString(),
      type: "ticket_replied",
      title: "پاسخ جدید برای تیکت شما",
      message: parsedBody.data.slice(0, 120),
      href: `/dashboard/tickets/${ticketId}`,
      entityType: "ticket",
      entityId: ticketId,
      eventKey: `ticket-message:${ticketMessage._id.toString()}`,
    });
  } else {
    await notifyAdmins({
      type: "ticket_replied",
      title: "پاسخ جدید در تیکت دریافت شد",
      message: parsedBody.data.slice(0, 120),
      ticketId,
      eventKey: `ticket-message:${ticketMessage._id.toString()}`,
    });
  }

  revalidatePath(`/dashboard/tickets/${ticketId}`);
  revalidatePath(`/panel/tickets/${ticketId}`);
  revalidatePath("/dashboard/tickets");
  revalidatePath("/panel/tickets");

  return {
    success: true,
    message: "پیام شما با موفقیت ارسال شد.",
    ticketId,
  };
}

export async function closeTicket(
  ticketId: string,
): Promise<TicketActionState> {
  const user = await getSessionUser();
  if (!user)
    return {
      success: false,
      message: "لطفاً ابتدا وارد حساب کاربری شوید.",
    };

  await connectDB();
  const query =
    user.role === "ADMIN"
      ? { _id: ticketId }
      : { _id: ticketId, userId: user.id };
  const ticket = await Ticket.findOne(query);
  if (ticket && ticket.status !== "closed") {
    ticket.history.push({
      action: "status_changed",
      from: ticket.status,
      to: "closed",
      changedBy: new mongoose.Types.ObjectId(user.id),
      changedAt: new Date(),
    });
    ticket.status = "closed";
    await ticket.save();
  }
  if (!ticket)
    return {
      success: false,
      message: "تیکت پیدا نشد یا دسترسی ندارید.",
    };

  revalidatePath(`/dashboard/tickets/${ticketId}`);
  revalidatePath(`/panel/tickets/${ticketId}`);
  revalidatePath("/dashboard/tickets");
  revalidatePath("/panel/tickets");

  return {
    success: true,
    message: "تیکت بسته شد.",
    ticketId,
  };
}

export async function getUserTickets() {
  const user = await getSessionUser();
  if (!user) return [];

  await connectDB();
  const tickets = await Ticket.find({ userId: user.id })
    .sort({ updatedAt: -1 })
    .lean();
  return serialize(tickets);
}

export async function getTicketForUser(ticketId: string, page = 1) {
  const user = await getSessionUser();
  if (!user) return null;

  await connectDB();
  const query =
    user.role === "ADMIN"
      ? { _id: ticketId }
      : { _id: ticketId, userId: user.id };
  const safePage = Math.max(1, page);
  const messageLimit = 10;
  const ticket = await Ticket.findOne(query).lean();
  if (!ticket) return null;

  const [messages, messageCount] = await Promise.all([
    TicketMessage.find({ ticketId })
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * messageLimit)
      .limit(messageLimit)
      .lean(),
    TicketMessage.countDocuments({ ticketId }),
  ]);
  const ticketUser = await User_Shop.findById(ticket.userId)
    .select("name")
    .lean();
  return serialize({
    ticket,
    userName: ticketUser?.name ?? "\u06a9\u0627\u0631\u0628\u0631",
    messages: messages.reverse(),
    currentPage: safePage,
    totalPages: Math.ceil(messageCount / messageLimit),
  });
}

export async function getAdminTickets(params?: {
  status?: TicketStatus;
  priority?: TicketPriority;
  search?: string;
  assignedAdminId?: string;
  page?: number;
}) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN")
    return { tickets: [], total: 0, totalPages: 0 };

  await connectDB();
  const page = Math.max(1, params?.page ?? 1);
  const limit = 10;
  const query: Record<string, unknown> = {};
  if (params?.status) query.status = params.status;
  if (params?.priority) query.priority = params.priority;
  if (params?.assignedAdminId === "unassigned") query.assignedAdminId = null;
  else if (params?.assignedAdminId)
    query.assignedAdminId = params.assignedAdminId;
  if (params?.search?.trim()) {
    const search = escapeRegex(params.search.trim());
    query.$or = [
      { ticketNumber: { $regex: search, $options: "i" } },
      { subject: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } },
    ];
  }

  const [tickets, total] = await Promise.all([
    Ticket.find(query)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Ticket.countDocuments(query),
  ]);

  return serialize({ tickets, total, totalPages: Math.ceil(total / limit) });
}

export async function getAdminUsers() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") return [];
  await connectDB();
  const admins = await User_Shop.find({ role: "ADMIN" })
    .select("_id name email")
    .sort({ name: 1 })
    .lean();
  return serialize(admins);
}

const adminTicketUpdateSchema = z.object({
  status: z.enum(["open", "pending", "answered", "closed"]).optional(),
  priority: z.enum(["low", "normal", "high", "urgent"]).optional(),
  assignedAdminId: z.string().nullable().optional(),
});

export async function updateTicketAdmin(
  ticketId: string,
  input: z.input<typeof adminTicketUpdateSchema>,
): Promise<TicketActionState> {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return {
      success: false,
      message: "شما دسترسی لازم را ندارید.",
    };
  }
  const parsed = adminTicketUpdateSchema.safeParse(input);
  if (!parsed.success)
    return {
      success: false,
      message: "اطلاعات تغییر تیکت معتبر نیست.",
    };

  await connectDB();
  const ticket = await Ticket.findById(ticketId);
  if (!ticket)
    return {
      success: false,
      message: "تیکت پیدا نشد.",
    };

  const now = new Date();
  const history: ITicketHistoryEntry[] = [];
  if (parsed.data.status && parsed.data.status !== ticket.status) {
    history.push({
      action: "status_changed",
      from: ticket.status,
      to: parsed.data.status,
      changedBy: new mongoose.Types.ObjectId(user.id),
      changedAt: now,
    });
    ticket.status = parsed.data.status;
  }
  if (parsed.data.priority && parsed.data.priority !== ticket.priority) {
    history.push({
      action: "priority_changed",
      from: ticket.priority,
      to: parsed.data.priority,
      changedBy: new mongoose.Types.ObjectId(user.id),
      changedAt: now,
    });
    ticket.priority = parsed.data.priority;
  }
  if (parsed.data.assignedAdminId !== undefined) {
    const nextAssignee = parsed.data.assignedAdminId || null;
    const currentAssignee = ticket.assignedAdminId?.toString() ?? null;
    if (nextAssignee !== currentAssignee) {
      if (nextAssignee) {
        const admin = await User_Shop.findOne({
          _id: nextAssignee,
          role: "ADMIN",
        })
          .select("_id")
          .lean();
        if (!admin)
          return {
            success: false,
            message: "ادمین انتخاب‌شده معتبر نیست.",
          };
      }
      history.push({
        action: "assigned",
        from: currentAssignee,
        to: nextAssignee,
        changedBy: new mongoose.Types.ObjectId(user.id),
        changedAt: now,
      });
      ticket.assignedAdminId = nextAssignee;
    }
  }
  if (history.length === 0)
    return {
      success: true,
      message: "تغییری برای ذخیره وجود نداشت.",
      ticketId,
    };
  ticket.history.push(...history);
  await ticket.save();
  revalidatePath("/panel/tickets");
  revalidatePath(`/panel/tickets/${ticketId}`);
  revalidatePath(`/dashboard/tickets/${ticketId}`);
  return {
    success: true,
    message: "تغییرات تیکت ذخیره شد.",
    ticketId,
  };
}
