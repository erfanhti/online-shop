import ProductCard from "@/components/modules/mainPage/ProductCard";
import type { IProduct } from "@/models/Product";

interface ProductRowProps {
  products: IProduct[];
}

// گرید ریسپانسیو: موبایل ۲ ستون، تبلت ۳ ستون، دسکتاپ ۴ ستون
function ProductRow({ products }: ProductRowProps) {
  if (!products || products.length === 0) return null;

  return (
    <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scrollbar-none sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:pb-0 lg:grid-cols-4 md:gap-6">
      {products.map((product) => (
        <div key={product._id} className="w-[min(78vw,18rem)] shrink-0 snap-start sm:w-auto">
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}

export default ProductRow;
