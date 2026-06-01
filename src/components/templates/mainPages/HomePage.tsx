//@ts-nocheck
import AddToCartButton from "@/components/modules/mainPage/AddToCartButton";
import { e2p, sp } from "@/utils/replaceNumbers";
import { DollarSign, Image, TrendingUp } from "lucide-react";
import Link from "next/link";
import Pagination from "../../modules/Pagination";
import ProductCard from "../../modules/mainPage/ProductCard";

function HomePage({ products, totalPages, currentPage }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 p-4">
      {products?.map((product) => {
        return <ProductCard key={product._id} product={product} />;
      })}
      <div className="col-span-full">
        {products?.length > 0 && (
          <Pagination currentPage={currentPage} totalPages={totalPages} />
        )}
      </div>
    </div>
  );
}

export default HomePage;
