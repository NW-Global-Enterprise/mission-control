"use client";

import { useEffect, useState } from "react";

const formatNow = (): string =>
  new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date());

export const LiveClock = () => {
  const [value, setValue] = useState<string>(formatNow());

  useEffect(() => {
    const id = window.setInterval(() => setValue(formatNow()), 1000 * 30);
    return () => window.clearInterval(id);
  }, []);

  return <span className="text-xs text-muted-foreground">{value}</span>;
};
