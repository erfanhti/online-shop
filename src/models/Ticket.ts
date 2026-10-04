import mongoose, { model, models, Schema } from "mongoose";

export type TicketStatus = "open" | "pending" | "answered" | "closed";
export type TicketPriority = "low" | "normal" | "high" | "urgent";

export type TicketHistoryAction =
  | "status_changed"
  | "priority_changed"
  | "assigned";

export interface ITicketHistoryEntry {
  action: TicketHistoryAction;
  from?: string | null;
  to?: string | null;
  changedBy: mongoose.Types.ObjectId;
  changedAt: Date;
}

export interface ITicket {
  _id: string;
  ticketNumber: string;
  userId: mongoose.Types.ObjectId;
  subject: string;
  category: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedAdminId?: mongoose.Types.ObjectId | null;
  lastMessageAt: Date;
  lastMessageBy: "USER" | "ADMIN";
  history: ITicketHistoryEntry[];
  createdAt?: Date;
  updatedAt?: Date;
}

const ticketSchema = new Schema<ITicket>(
  {
    ticketNumber: { type: String, required: true, unique: true, index: true },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
      required: true,
      index: true,
    },
    subject: { type: String, required: true, trim: true, maxlength: 160 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    priority: {
      type: String,
      enum: ["low", "normal", "high", "urgent"],
      default: "normal",
    },
    status: {
      type: String,
      enum: ["open", "pending", "answered", "closed"],
      default: "open",
      index: true,
    },
    assignedAdminId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
      default: null,
      index: true,
    },
    lastMessageAt: { type: Date, default: () => new Date(), index: true },
    lastMessageBy: { type: String, enum: ["USER", "ADMIN"], required: true },
    history: {
      type: [
        {
          action: {
            type: String,
            enum: ["status_changed", "priority_changed", "assigned"],
            required: true,
          },
          from: { type: String, default: null },
          to: { type: String, default: null },
          changedBy: {
            type: Schema.Types.ObjectId,
            ref: "User_Shop",
            required: true,
          },
          changedAt: { type: Date, default: () => new Date() },
        },
      ],
      default: [],
    },
  },
  { timestamps: true },
);

ticketSchema.index({ userId: 1, updatedAt: -1 });
ticketSchema.index({ status: 1, updatedAt: -1 });

const Ticket = models.Ticket || model<ITicket>("Ticket", ticketSchema);

export default Ticket;
