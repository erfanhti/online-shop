"use client";

import { useEffect, useRef, useState } from "react";
import { Users, Package, Truck, ThumbsUp } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";
import type { LucideIcon } from "lucide-react";

interface Stat {
  icon: LucideIcon;
  value: number;
  suffix: string;
  label: string;
  color: string;
  bg: string;
}

const STATS: Stat[] = [
  {
    icon: Users,
    value: 10000,
    suffix: "+",
    label: "مشتری راضی",
    color: "text-sky-600 dark:text-sky-400",
    bg: "bg-sky-50 dark:bg-sky-900/20",
  },
  {
    icon: Package,
    value: 5000,
    suffix: "+",
    label: "محصول متنوع",
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
  },
  {
    icon: Truck,
    value: 25000,
    suffix: "+",
    label: "سفارش ارسال‌شده",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-900/20",
  },
  {
    icon: ThumbsUp,
    value: 98,
    suffix: "٪",
    label: "رضایت مشتریان",
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-50 dark:bg-rose-900/20",
  },
];

const DURATION = 1500;

function useCountUp(target: number, start: boolean): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;

    let startTime: number | null = null;
    let frameId: number;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / DURATION, 1);
      // easeOutQuad برای حس نرم‌تر در انتهای انیمیشن
      const eased = 1 - (1 - progress) * (1 - progress);
      setValue(Math.floor(eased * target));

      if (progress < 1) frameId = requestAnimationFrame(step);
      else setValue(target);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [start, target]);

  return value;
}

interface StatItemProps {
  stat: Stat;
  start: boolean;
}

function StatItem({ stat, start }: StatItemProps) {
  const count = useCountUp(stat.value, start);
  const Icon = stat.icon;

  return (
    <div className="flex flex-col items-center gap-3 text-center p-5">
      <div
        className={`w-14 h-14 rounded-2xl flex items-center justify-center ${stat.bg}`}
      >
        <Icon className={`w-7 h-7 ${stat.color}`} />
      </div>
      <p className={`text-3xl md:text-4xl font-black ${stat.color}`}>
        {e2p(count)}
        {stat.suffix}
      </p>
      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
        {stat.label}
      </p>
    </div>
  );
}

export default function StatsCounterSection() {
  const ref = useRef<HTMLElement | null>(null);
  const [start, setStart] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStart(true);
          observer.unobserve(node);
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700"
    >
      <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-gray-100 dark:divide-gray-700">
        {STATS.map((stat, i) => (
          <StatItem key={stat.label} stat={stat} start={start} />
        ))}
      </div>
    </section>
  );
}
