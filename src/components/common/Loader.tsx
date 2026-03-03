"use client";

export interface LoaderProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "h-5 w-5 border-2",
  md: "h-8 w-8 border-2",
  lg: "h-12 w-12 border-3",
};

export function Loader({ size = "md", className = "" }: LoaderProps) {
  return (
    <div
      className={`animate-spin rounded-full border-zinc-300 border-t-zinc-700 dark:border-zinc-600 dark:border-t-zinc-300 ${sizeClasses[size]} ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}
