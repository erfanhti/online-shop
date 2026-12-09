"use server";
import mongoose from "mongoose";
import Review from "@/models/Review";
import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { isMongoDuplicateError } from "@/utils/errorHelpers";
import User_Shop from "@/models/User";
import { createNotification } from "@/utils/createNotification";

// ─────────────────────────────────────────
interface SubmitReviewResult {
  success: boolean;
  message: string;
}

interface ReviewStats {
  _id: mongoose.Types.ObjectId;
  numReviews: number;
  avgRating: number;
}

// ─────────────────────────────────────────

export async function submitReview(
  productId: string,
  userId: string,
  rating: number,
  comment: string,
): Promise<SubmitReviewResult> {
  try {
    await connectDB();

    const user = await getServerSession(authOptions);
    if (!user || !user?.user?.id)
      return { success: false, message: "لطفا ابتدا وارد شوید" };

    if (userId !== user.user.id)
      return {
        success: false,
        message: "شما دسترسی لازم برای انجام این عملیات را ندارید",
      };

    if (!mongoose.isValidObjectId(productId)) {
      return { success: false, message: "شناسه محصول معتبر نیست" };
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return { success: false, message: "امتیاز وارد شده معتبر نیست" };
    }

    if (typeof comment !== "string" || comment.length > 500) {
      return { success: false, message: "متن نظر بیش از حد طولانی است" };
    }

    const productExists = await Product.exists({ _id: productId, isActive: true });
    if (!productExists) {
      return { success: false, message: "محصول موردنظر پیدا نشد" };
    }

    await Review.create({
      product: productId,
      user: user.user.id,
      rating,
      comment: comment.trim(),
    });

    // محاسبه مجدد و سریع میانگین فقط برای همین محصول
    const stats = await Review.aggregate<ReviewStats>([
      { $match: { product: new mongoose.Types.ObjectId(productId) } },
      {
        $group: {
          _id: "$product",
          numReviews: { $sum: 1 },
          avgRating: { $avg: "$rating" },
        },
      },
    ]);

    //به‌روزرسانی فیلدهای میانگین و تعداد در محصول
    if (stats.length > 0) {
      await Product.findByIdAndUpdate(productId, {
        numReviews: stats[0].numReviews,
        rating: Math.round(stats[0].avgRating * 10) / 10,
      });
    }

    const admins = await User_Shop.find({ role: "ADMIN" }).select("_id").lean();
    await Promise.all(admins.map((admin) => createNotification({
      recipientId: admin._id.toString(),
      type: "new_review",
      title: "نظر جدید ثبت شد",
      message: "یک نظر جدید برای محصول ثبت شده است.",
      href: `/panel/products/${productId}`,
      entityType: "review",
      entityId: productId,
      eventKey: `review-created:${productId}:${user.user.id}:${admin._id.toString()}`,
    })));

    revalidatePath(`/product/${productId}`);

    return { success: true, message: "امتیاز شما با موفقیت ثبت شد." };
  } catch (error) {
    if (isMongoDuplicateError(error)) {
      return {
        success: false,
        message: "شما قبلاً برای این محصول امتیاز ثبت کرده‌اید.",
      };
    }
    return {
      success: false,
      message: "خطایی در ثبت امتیاز رخ داد. لطفاً دوباره تلاش کنید.",
    };
  }
}
