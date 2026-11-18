import Cart from "@/models/Cart";

interface PopulatedCartItemForCleanup {
  _id: string;
  productId: { isActive: boolean } | null;
}

interface PopulatedCartForCleanup {
  _id: string;
  items: PopulatedCartItemForCleanup[];
}

/** Removes deleted or inactive products from a user's cart. */
export async function cleanUserCart(userId: string): Promise<void> {
  const cart = (await Cart.findOne({ userId }).populate({
    path: "items.productId",
    select: "isActive",
  })) as PopulatedCartForCleanup | null;

  if (!cart) return;

  const invalidItemIds = cart.items
    .filter((item) => !item.productId || !item.productId.isActive)
    .map((item) => item._id);

  if (invalidItemIds.length > 0) {
    await Cart.updateOne(
      { _id: cart._id },
      { $pull: { items: { _id: { $in: invalidItemIds } } } },
    );
  }
}
