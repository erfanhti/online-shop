import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface PublicInfoPageProps {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  children: ReactNode;
}

export default function PublicInfoPage({
  eyebrow,
  title,
  description,
  icon: Icon,
  children,
}: PublicInfoPageProps) {
  return (
    <section className="min-h-[calc(100vh-180px)] bg-gray-50 px-4 py-10 dark:bg-gray-700 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
            <Icon size={32} strokeWidth={1.8} />
          </div>
          <p className="mb-3 text-sm font-bold text-sky-600 dark:text-sky-400">
            {eyebrow}
          </p>
          <h1 className="mb-4 text-3xl font-black text-gray-900 dark:text-white sm:text-4xl">
            {title}
          </h1>
          <p className="mx-auto max-w-2xl leading-8 text-gray-600 dark:text-gray-300">
            {description}
          </p>
        </div>
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-10">
          {children}
        </div>
      </div>
    </section>
  );
}
