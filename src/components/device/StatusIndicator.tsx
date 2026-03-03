"use client";

export interface StatusIndicatorProps {
  online: boolean;
  pulse?: boolean;
  className?: string;
}

export function StatusIndicator({ online, pulse = true, className = "" }: StatusIndicatorProps) {
  return (
    <span
      className={`inline-block h-2.5 w-2.5 rounded-full ${online ? "bg-emerald-500" : "bg-zinc-400 dark:bg-zinc-500"} ${pulse && online ? "animate-pulse" : ""} ${className}`}
      title={online ? "Online" : "Offline"}
      aria-label={online ? "Online" : "Offline"}
    />
  );
}
