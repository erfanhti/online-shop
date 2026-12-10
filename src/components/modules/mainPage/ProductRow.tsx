import ProductCard from "@/components/modules/mainPage/ProductCard";
import type { IProduct } from "@/models/Product";

interface ProductRowProps {
  products: IProduct[];
}

// گرید ریسپانسیو: موبایل ۲ ستون، تبلت ۳ ستون، دسکتاپ ۴ ستون
function ProductRow({ products }: ProductRowProps) {
  if (!products || products.length === 0) return null;

  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 md:gap-6">
      {products.map((product) => (
        <div key={product._id} className="w-[min(78vw,18rem)] shrink-0 snap-start sm:w-auto">
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}

export default ProductRow;
