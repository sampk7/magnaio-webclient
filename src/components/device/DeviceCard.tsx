"use client";

import Link from "next/link";
import type { Device } from "@/store/useDeviceStore";
import { StatusIndicator } from "./StatusIndicator";

export interface DeviceCardProps {
  device: Device;
}

export function DeviceCard({ device }: DeviceCardProps) {
  return (
    <Link
      href={`/dashboard/${device.id}`}
      className="block rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-zinc-700 dark:bg-zinc-800"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
            {device.label ?? device.id}
          </p>
          <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">{device.id}</p>
        </div>
        <StatusIndicator online={device.online} />
      </div>
    </Link>
  );
}
