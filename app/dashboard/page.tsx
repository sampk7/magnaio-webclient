"use client";

import { useMemo } from "react";
import { useMQTT } from "@/hooks/useMQTT";
import { useDeviceStore } from "@/store/useDeviceStore";
import { DeviceCard } from "@/components/device/DeviceCard";
import { Button } from "@/components/common/Button";

const DEFAULT_BROKER = process.env.NEXT_PUBLIC_MQTT_BROKER ?? "ws://192.168.1.84:9001";


export default function DashboardPage() {
  const { connected, error, status, isConnecting, connect, disconnect } = useMQTT({
    brokerUrl: DEFAULT_BROKER,
    subscribeGlobalSignaling: false,
  });
  const devicesObj = useDeviceStore((s) => s.devices);
  const devices = useMemo(() => Object.values(devicesObj), [devicesObj]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Devices</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              {status === "connecting"
                ? "Connecting..."
                : status === "connected"
                ? "Connected"
                : status === "failed"
                ? "Failed"
                : "Disconnected"}
            </span>
            <Button
              variant={connected ? "secondary" : "primary"}
              size="sm"
              onClick={() => {
                if (connected) {
                  disconnect();
                }
                connect();
              }}
              disabled={isConnecting}
            >
              {isConnecting ? "Connecting..." : "Reconnect"}
            </Button>
          </div>
        </div>
        {error && (
          <p className="px-4 pb-2 text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
      </header>

      <div className="mx-auto max-w-4xl px-4 py-6">
        {devices.length === 0 && (
          <p className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-zinc-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
            No devices yet. Connect MQTT and ensure devices publish to{" "}
            <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">devices/status</code>.
          </p>
        )}
        <ul className="grid gap-4 sm:grid-cols-2">
          {devices.map((device) => (
            <li key={device.id}>
              <DeviceCard device={device} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
