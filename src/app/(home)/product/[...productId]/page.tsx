//@ts-nocheck
import HomeProductDetail from "@/components/templates/mainPages/HomeProductDetail";
import Product from "@/models/Product";
import Cart from "@/models/Cart";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { notFound } from "next/navigation";
import ErrorPage from "@/components/templates/ErrorPage";
import Review from "@/models/Review";
import Wishlist from "@/models/Wishlist";

const serialize = (data) => JSON.parse(JSON.stringify(data));

export default async function ProductDetailsPage({ params }) {
  const {
    productId: [id],
  } = await params;

  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    const product = await Product.findOne({ _id: id }).populate("category");
    if (!product) notFound();

    const [reviews, cart, wishlist, relatedProductsRaw] = await Promise.all([
      Review.find({ product: id }).populate("user", "name").sort({ createdAt: -1 }),
      userId ? Cart.findOne({ userId }).lean() : null,
      userId ? Wishlist.findOne({ userId }).lean() : null,
      Product.find({
        category: product.category._id,
        _id: { $ne: id },
        isActive: true,
      })
        .limit(6)
        .lean(),
    ]);

    let initialInCart = false;
    let initialIsFavorite = false;

    if (cart) {
      initialInCart = cart.items.some(
        (item) => item.productId.toString() === id,
      );
    }
    if (wishlist) {
      initialIsFavorite = wishlist.products.some(
        (pId) => pId.toString() === id,
      );
    }

    return (
      <HomeProductDetail
        product={serialize(product)}
        productReviews={serialize(reviews)}
        initialInCart={initialInCart}
        initialIsFavorite={initialIsFavorite}
        currentUserId={userId}
        relatedProducts={serialize(relatedProductsRaw)}
      />
    );
  } catch (error) {
    console.log(error);
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

// //@ts-nocheck
// // page.tsx
// import HomeProductDetail from "@/components/templates/mainPages/HomeProductDetail";
// import Product from "@/models/Product";
// import Cart from "@/models/Cart";
// import connectDB from "@/utils/connectDB";
// import { getServerSession } from "next-auth";
// import { authOptions } from "@/app/api/auth/[...nextauth]/route";
// import { notFound } from "next/navigation";
// import ErrorPage from "@/components/templates/ErrorPage";
// import Review from "@/models/Review";
// import Wishlist from "@/models/Wishlist";

// const serialize = (data) => JSON.parse(JSON.stringify(data));

// export default async function ProductDetailsPage({ params }) {
//   const {
//     productId: [id],
//   } = await params;

//   try {
//     await connectDB();

//     const session = await getServerSession(authOptions);
//     const userId = session?.user?.id;

//     const product = await Product.findOne({ _id: id }).populate("category");
//     if (!product) notFound();

//     const reviews = await Review.find({ product: id })
//       .populate("user", "name")
//       .sort({ createdAt: -1 });

//     let initialInCart = false;
//     let initialIsFavorite = false;

//     if (userId) {
//       const cart = await Cart.findOne({ userId }).lean();
//       if (cart) {
//         initialInCart = cart.items.some(
//           (item) => item.productId.toString() === id,
//         );
//       }
//     }

//     if (userId) {
//       const wishlist = await Wishlist.findOne({ userId }).lean();
//       if (wishlist) {
//         initialIsFavorite = wishlist.products.some(
//           (pId) => pId.toString() === id,
//         );
//       }
//     }
    
//     return (
//       <HomeProductDetail
//         product={serialize(product)}
//         productReviews={serialize(reviews)}
//         initialInCart={initialInCart}
//         initialIsFavorite={initialIsFavorite}
//         currentUserId={userId}
//       />
//     );
//   } catch (error) {
//     console.log(error);
//     return (
//       <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
//     );
//   }
// }
