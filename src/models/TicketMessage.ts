import mongoose, { model, models, Schema } from "mongoose";

export interface ITicketMessage {
  _id: string;
  ticketId: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  senderRole: "USER" | "ADMIN";
  body: string;
  attachments: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

const ticketMessageSchema = new Schema<ITicketMessage>(
  {
    ticketId: {
      type: Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
      index: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
      required: true,
      index: true,
    },
    senderRole: { type: String, enum: ["USER", "ADMIN"], required: true },
    body: { type: String, required: true, trim: true, maxlength: 5000 },
    attachments: { type: [String], default: [] },
  },
  { timestamps: true },
);

ticketMessageSchema.index({ ticketId: 1, createdAt: 1 });

const TicketMessage =
  models.TicketMessage || model<ITicketMessage>("TicketMessage", ticketMessageSchema);

export default TicketMessage;
