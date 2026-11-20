import mongoose, { model, models, Schema } from "mongoose";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

interface IOrderProduct<TProduct = mongoose.Types.ObjectId> {
  productId: TProduct;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface IShippingAddress {
  _id: string;
  title: string;
  province: string;
  city: string;
  fullAddress: string;
  postalCode: string;
  phoneNumber: string;
  isDefault?: boolean;
}

interface IStatusHistoryEntry {
  status: OrderStatus;
  changedAt: Date;
}

interface IOrder<TProduct = mongoose.Types.ObjectId> {
  _id: string;
  userId: mongoose.Types.ObjectId;
  orderNumber: string;
  checkoutKey?: string | null;
  products: IOrderProduct<TProduct>[];
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  totalPrice: number;
  shippingAddress: IShippingAddress;
  status: OrderStatus;
  statusHistory: IStatusHistoryEntry[];
  paymentMethod: "card" | "wallet";
  shippingMethod: string;
  paymentStatus:
    "pending" | "verifying" | "paid" | "failed" | "refunded" | "needs_review";
  refId?: string | null;
  authority?: string | null;
  paymentExpiresAt?: Date | null;
  archivedAt?: Date | null;
  couponCode?: string;
  notes?: string;
  cancelReason?: string;
  cancelDescription?: string;
  whoCancelled?: "ADMIN" | "USER";
  trackingNumber?: string | number;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

const orderSchema = new Schema<IOrder>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
      required: [true, "شناسه کاربر الزامی است"],
    },
    orderNumber: {
      type: String,
      unique: true,
      required: [true, "شماره سفارش الزامی است"],
    },
    checkoutKey: {
      type: String,
      default: null,
      index: true,
    },
    products: [
      {
        productId: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        price: {
          type: Number,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        image: String,
      },
    ],
    subtotal: {
      type: Number,
      required: [true, "مجموع الزامی است"],
      min: 0,
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    shippingCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    taxAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalPrice: {
      type: Number,
      required: [true, "قیمت کل الزامی است"],
      min: 0,
    },
    shippingAddress: {
      title: {
        type: String,
        required: [true, "نام کامل الزامی است"],
      },
      province: {
        type: String,
        required: [true, "شهر الزامی است"],
      },
      city: {
        type: String,
        required: [true, "شهر الزامی است"],
      },
      fullAddress: {
        type: String,
        required: [true, "آدرس الزامی است"],
      },
      postalCode: {
        type: String,
        required: [true, "کد پستی الزامی است"],
      },
      phoneNumber: {
        type: String,
        required: [true, "شماره تلفن الزامی است"],
      },
    },
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ],
      default: "pending",
    },
    statusHistory: {
      type: [
        {
          status: {
            type: String,
            enum: [
              "pending",
              "confirmed",
              "processing",
              "shipped",
              "delivered",
              "cancelled",
            ],
            required: true,
          },
          changedAt: { type: Date, default: Date.now() },
        },
      ],
      default: [],
    },
    paymentMethod: {
      type: String,
      enum: ["card", "wallet"],
      default: "card",
      required: [true, "روش پرداخت الزامی است"],
    },
    shippingMethod: {
      type: String,
      required: [true, "روش ارسال الزامی است"],
    },
    paymentStatus: {
      type: String,
      enum: [
        "pending",
        "verifying",
        "paid",
        "failed",
        "refunded",
        "needs_review",
      ],
      default: "pending",
    },
    refId: {
      type: String,
      default: null,
    },
    authority: {
      type: String,
      default: null,
    },
    paymentExpiresAt: {
      type: Date,
      default: null,
      index: true,
    },
    archivedAt: {
      type: Date,
      default: null,
      index: true,
    },
    couponCode: String,
    notes: String,
    cancelReason: String,
    cancelDescription: String,
    whoCancelled: { type: String, enum: ["ADMIN", "USER"] },
  },
  {
    timestamps: true,
  },
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: 1, paymentStatus: 1, status: 1 });
orderSchema.index(
  { userId: 1, checkoutKey: 1 },
  {
    unique: true,
    partialFilterExpression: { checkoutKey: { $type: "string" } },
  },
);
orderSchema.index(
  { authority: 1 },
  { unique: true, partialFilterExpression: { authority: { $type: "string" } } },
);
orderSchema.index(
  { refId: 1 },
  { unique: true, partialFilterExpression: { refId: { $type: "string" } } },
);

const Order = models.Order || model<IOrder>("Order", orderSchema);

export default Order;
export type { IOrder, IOrderProduct, IShippingAddress, OrderStatus };
