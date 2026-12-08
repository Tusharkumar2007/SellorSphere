"use client";

import { Clock } from "lucide-react";
import { useEffect, useState } from "react";

export interface WorkshopCountdownProps {
  enabled: boolean;
  targetDate: string | null;
  showDays: boolean;
  showHours: boolean;
  showMinutes: boolean;
  showSeconds: boolean;
  label: string;
  variant?: "badge" | "preview";
}

export function WorkshopCountdown({
  enabled,
  targetDate,
  showDays,
  showHours,
  showMinutes,
  showSeconds,
  label,
  variant = "badge",
}: WorkshopCountdownProps) {
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled && variant !== "preview") {
      return;
    }

    const sync = () => setNowMs(Date.now());
    const initTimer = window.setTimeout(sync, 0);
    const interval = window.setInterval(sync, 1000);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, [enabled, variant]);

  if (!enabled && variant !== "preview") {
    return null;
  }

  const targetMs = targetDate ? new Date(targetDate).getTime() : Number.NaN;
  const hasValidTarget = Boolean(targetDate) && Number.isFinite(targetMs);

  const pillClassName =
    "inline-flex min-w-0 items-center gap-1.5 rounded-full border border-[#183328]/10 bg-[#F4F1EA] px-2.5 py-1 text-[11px] font-medium text-[#183328] whitespace-nowrap tabular-nums";

  if (!hasValidTarget) {
    if (variant !== "preview") return null;
    return (
      <span className={pillClassName}>
        <Clock className="h-3 w-3 shrink-0" />
        <span>Select date &amp; time to preview</span>
      </span>
    );
  }

  if (nowMs === null) {
    return null;
  }

  if (targetMs <= nowMs) {
    return (
      <span role="status" aria-live="polite" className={pillClassName}>
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#183328] animate-pulse" />
        <span>Live Now</span>
      </span>
    );
  }

  let rem = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const parts: string[] = [];

  if (showDays) {
    const days = Math.floor(rem / 86400);
    rem %= 86400;
    parts.push(`${days}d`);
  }
  if (showHours) {
    const hours = Math.floor(rem / 3600);
    rem %= 3600;
    parts.push(`${hours}h`);
  }
  if (showMinutes) {
    const minutes = Math.floor(rem / 60);
    rem %= 60;
    parts.push(`${minutes}m`);
  }
  if (showSeconds || parts.length === 0) {
    const seconds = rem;
    parts.push(`${seconds}sec`);
  }

  const suffix = label.trim() || "left to start";

  return (
    <span role="timer" aria-live="polite" className={pillClassName}>
      <Clock className="h-3 w-3 shrink-0" />
      <span className="truncate">
        {parts.join(" : ")} {suffix}
      </span>
    </span>
  );
}
