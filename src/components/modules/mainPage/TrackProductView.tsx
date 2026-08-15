"use client";

import { useEffect } from "react";
import { addRecentlyViewed } from "@/utils/recentlyViewed";
import type { IProduct } from "@/models/Product";

interface TrackProductViewProps {
  product: IProduct;
}

// این کامپوننت چیزی رندر نمی‌کند؛ فقط با mount شدن، بازدید محصول را در localStorage ثبت می‌کند
export default function TrackProductView({ product }: TrackProductViewProps) {
  useEffect(() => {
    if (product?._id) addRecentlyViewed(product);
  }, [product?._id]);

  return null;
}
