"use client";

import { useEffect, useState } from "react";

export function useDiscountClock(endsAt?: Date | string | null): number {
  const [now, setNow] = useState(() => Date.now());
  const timestamp = endsAt ? new Date(endsAt).getTime() : 0;

  useEffect(() => {
    if (!Number.isFinite(timestamp) || timestamp <= Date.now()) return;

    const timeout = window.setTimeout(
      () => setNow(Date.now()),
      timestamp - Date.now() + 50,
    );
    return () => window.clearTimeout(timeout);
  }, [timestamp]);

  return now;
}
