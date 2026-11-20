import type { ReactNode } from "react";

type PageSkeletonVariant =
  | "home"
  | "list"
  | "detail"
  | "form"
  | "cart"
  | "checkout"
  | "dashboard"
  | "table";

interface PageSkeletonProps {
  variant: PageSkeletonVariant;
}

function Block({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-gray-300 dark:bg-gray-800/80 ${className}`}
    />
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div
      dir="rtl"
      aria-label="در حال بارگذاری"
      className="container mx-auto w-full min-w-0 space-y-6 px-3 py-4 sm:px-4 sm:py-6"
    >
      {children}
    </div>
  );
}

function HomeSkeleton() {
  return (
    <Shell>
      <Block className="h-40 w-full sm:h-56" />
      <Block className="h-8 w-48" />
      <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Block key={i} className="h-48 w-full sm:h-64" />
        ))}
      </div>
    </Shell>
  );
}

function ListSkeleton() {
  return (
    <Shell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Block className="h-9 w-44" />
        <Block className="h-10 w-32" />
      </div>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Block key={i} className="h-48 w-full" />
        ))}
      </div>
    </Shell>
  );
}

function DetailSkeleton() {
  return (
    <Shell>
      <Block className="h-8 w-56" />
      <div className="grid min-w-0 gap-6 md:grid-cols-2">
        <Block className="h-64 w-full sm:h-80 md:h-96" />
        <div className="space-y-4">
          <Block className="h-10 w-3/4" />
          <Block className="h-24 w-full" />
          <Block className="h-14 w-full" />
          <Block className="h-12 w-40" />
        </div>
      </div>
    </Shell>
  );
}

function FormSkeleton() {
  return (
    <Shell>
      <Block className="h-9 w-56" />
      <div className="space-y-5 rounded-2xl bg-white p-4 dark:bg-gray-800 sm:p-5">
        {Array.from({ length: 6 }, (_, i) => (
          <Block key={i} className="h-12 w-full" />
        ))}
        <Block className="h-12 w-36" />
      </div>
    </Shell>
  );
}

function CartSkeleton({ checkout = false }: { checkout?: boolean }) {
  return (
    <Shell>
      <Block className="h-9 w-52" />
      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          {Array.from({ length: checkout ? 3 : 4 }, (_, i) => (
            <Block key={i} className="h-28 w-full" />
          ))}
        </div>
        <Block className="h-64 w-full" />
      </div>
    </Shell>
  );
}

function DashboardSkeleton() {
  return (
    <Shell>
      <Block className="h-10 w-52" />
      <div className="grid min-w-0 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Block key={i} className="h-28 w-full" />
        ))}
      </div>
      <Block className="h-72 w-full" />
    </Shell>
  );
}

function TableSkeleton() {
  return (
    <Shell>
      <Block className="h-9 w-48" />
      <Block className="h-14 w-full" />
      <div className="min-w-0 space-y-3">
        {Array.from({ length: 8 }, (_, i) => (
          <Block key={i} className="h-14 w-full" />
        ))}
      </div>
    </Shell>
  );
}

export default function PageSkeleton({
  variant,
}: PageSkeletonProps): ReactNode {
  switch (variant) {
    case "home":
      return <HomeSkeleton />;
    case "list":
      return <ListSkeleton />;
    case "detail":
      return <DetailSkeleton />;
    case "form":
      return <FormSkeleton />;
    case "cart":
      return <CartSkeleton />;
    case "checkout":
      return <CartSkeleton checkout />;
    case "dashboard":
      return <DashboardSkeleton />;
    case "table":
      return <TableSkeleton />;
  }
}
