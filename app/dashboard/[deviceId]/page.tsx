"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useWebRTC } from "@/hooks/useWebRTC";
import { WebRTCVideoPlayer } from "@/components/remote/WebRTCVideoPlayer";
import { ControlOverlay } from "@/components/remote/ControlOverlay";
import { signalingService } from "@/services/signaling.service";

const DEFAULT_BROKER = process.env.NEXT_PUBLIC_MQTT_BROKER ?? "ws://192.168.1.84:9001";

export default function DeviceSessionPage() {
  const params = useParams();
  const deviceId = typeof params.deviceId === "string" ? params.deviceId : "";
  const { stream, error, connecting, initiateConnection, disconnect, sendPointer, deviceScreen } = useWebRTC(deviceId);

  // Ensure MQTT is connected when on this page (e.g. if opened directly or after refresh)
  useEffect(() => {
    if (!signalingService.isConnected()) {
      signalingService.connect(DEFAULT_BROKER);
    }
  }, []);

  return (
    <div className="min-h-screen bg-zinc-900">
      <header className="flex items-center justify-between border-b border-zinc-700 px-4 py-3">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-zinc-300 hover:text-white"
        >
          ← Dashboard
        </Link>
        <span className="text-sm text-zinc-400">Device: {deviceId || "—"}</span>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Video — no padding so getBoundingClientRect() matches visual position */}
        <main className="flex flex-1 items-center justify-center overflow-hidden bg-zinc-950">
          <div className="relative w-full max-w-4xl overflow-hidden rounded-xl bg-black min-h-[360px] flex flex-col items-center justify-center">
          {!stream && (
            <p className="absolute inset-0 flex items-center justify-center text-zinc-500 text-sm">
              No stream. Click &quot;Start session&quot; below to connect.
            </p>
          )}
          <WebRTCVideoPlayer
            stream={stream}
            className="aspect-video"
            onTap={(x, y) => sendPointer("tap", x, y)}
            onDragStart={(x, y) => sendPointer("down", x, y)}
            onDragMove={(x, y) => sendPointer("move", x, y)}
            onDragEnd={(x, y) => sendPointer("up", x, y)}
            deviceScreen={deviceScreen}
          />
          
        </div>
{/*       
        <ControlOverlay
            connecting={connecting}
            error={error}
            hasStream={!!stream}
            onStart={() => {
              signalingService.requestScreenShare(deviceId);
              initiateConnection();
            }}
            onDisconnect={disconnect}
          /> */}
      </main>

{/* Right sidebar controls */}
<aside className="flex w-64 shrink-0 flex-col gap-4 border-l border-zinc-700 bg-zinc-800 p-4">
  <div className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
    Remote Control
  </div>
  <ControlOverlay
    connecting={connecting}
    error={error}
    hasStream={!!stream}
    onStart={() => {
      signalingService.requestScreenShare(deviceId);
      initiateConnection();
    }}
    onDisconnect={disconnect}
  />
  {deviceScreen && (
    <div className="mt-auto rounded bg-zinc-900 p-2 font-mono text-[10px] text-zinc-500">
      Device: {deviceScreen.width}×{deviceScreen.height}
    </div>
  )}
</aside>
</div>
    </div>
  );
}
