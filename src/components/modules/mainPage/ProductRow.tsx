import ProductCard from "@/components/modules/mainPage/ProductCard";
import type { IProduct } from "@/models/Product";

interface ProductRowProps {
  products: IProduct[];
}

// گرید ریسپانسیو: موبایل ۲ ستون، تبلت ۳ ستون، دسکتاپ ۴ ستون
function ProductRow({ products }: ProductRowProps) {
  if (!products || products.length === 0) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}

export default ProductRow;
