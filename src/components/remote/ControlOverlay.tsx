"use client";

import { Button } from "@/components/common/Button";
import { Loader } from "@/components/common/Loader";

export interface ControlOverlayProps {
  connecting: boolean;
  error: string | null;
  hasStream: boolean;
  onStart: () => void;
  onDisconnect: () => void;
  className?: string;
}

export function ControlOverlay({
  connecting,
  error,
  hasStream,
  onStart,
  onDisconnect,
  className = "",
}: ControlOverlayProps) {
  return (
    <div className={`  bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-black/60 px-4 py-3 text-white backdrop-blur-sm ${className}`}>
      <div className="flex items-center gap-3">
        {connecting && <Loader size="sm" className="border-white/80 border-t-transparent" />}
        {error && <p className="text-sm text-red-300">{error}</p>}
        {hasStream && <span className="text-sm text-emerald-300">Live</span>}
      </div>
      <div className="flex gap-2">
        {!hasStream && !connecting && (
          <Button variant="primary" size="sm" onClick={onStart}>
            Start session
          </Button>
        )}
        {(hasStream || connecting) && (
          <Button variant="danger" size="sm" onClick={onDisconnect}>
            End session
          </Button>
        )}
      </div>
    </div>
  );
}
