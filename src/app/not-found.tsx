import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-4xl font-black text-sky-600">۴۰۴</h1>
      <p className="text-gray-500">صفحه مورد نظر یافت نشد</p>
      <Link href="/" className="bg-sky-700 text-white px-6 py-3 rounded-xl">
        بازگشت به فروشگاه
      </Link>
    </div>
  );
}
