"use client";

import { useEffect, useRef, useState, MouseEvent, PointerEvent } from "react";
import type { DeviceScreen } from "@/hooks/useWebRTC";

export interface WebRTCVideoPlayerProps {
  stream: MediaStream | null;
  deviceScreen: DeviceScreen | null;
  muted?: boolean;
  className?: string;
  onTap?: (xNorm: number, yNorm: number) => void;
  onDragStart?: (xNorm: number, yNorm: number) => void;
  onDragMove?: (xNorm: number, yNorm: number) => void;
  onDragEnd?: (xNorm: number, yNorm: number) => void;
}

export function WebRTCVideoPlayer({
  stream,
  deviceScreen,
  muted = true,
  className = "",
  onTap,
  onDragStart,
  onDragMove,
  onDragEnd,
}: WebRTCVideoPlayerProps) {
  const videoRef   = useRef<HTMLVideoElement>(null);
  const isDragging = useRef(false);
  const hasMoved   = useRef(false);

  const [containerSize, setContainerSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const compute = () => {
      const h = Math.round(window.innerHeight * 0.8);
      const aspect = deviceScreen
        ? deviceScreen.width / deviceScreen.height
        : 9 / 19.5;
      setContainerSize({ w: Math.round(h * aspect), h });
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, [deviceScreen]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !stream) return;
    video.srcObject = stream;
    return () => { video.srcObject = null; };
  }, [stream]);

  if (!stream || !containerSize) return null;

  const getNormalized = (
    clientX: number,
    clientY: number,
    clamp = false
  ): { xNorm: number; yNorm: number } | null => {
    const video = videoRef.current;
    if (!video) return null;

    const elRect = video.getBoundingClientRect();

    const intrinsicW = video.videoWidth  || deviceScreen?.width  || 1080;
    const intrinsicH = video.videoHeight || deviceScreen?.height || 2280;

    const videoAspect = intrinsicW / intrinsicH;
    const elAspect    = elRect.width / elRect.height;

    let contentW: number, contentH: number;
    if (videoAspect > elAspect) {
      contentW = elRect.width;
      contentH = elRect.width / videoAspect;
    } else {
      contentH = elRect.height;
      contentW = elRect.height * videoAspect;
    }

    const left = elRect.left + (elRect.width  - contentW) / 2;
    const top  = elRect.top  + (elRect.height - contentH) / 2;

    const xNorm = (clientX - left) / contentW;
    const yNorm = (clientY - top)  / contentH;

    if (clamp) {
      return {
        xNorm: Math.max(0, Math.min(1, xNorm)),
        yNorm: Math.max(0, Math.min(1, yNorm)),
      };
    }
    if (xNorm < 0 || xNorm > 1 || yNorm < 0 || yNorm > 1) return null;
    return { xNorm, yNorm };
  };

  const handlePointerDown = (e: PointerEvent<HTMLVideoElement>) => {
    const coords = getNormalized(e.clientX, e.clientY);
    if (!coords) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDragging.current = true;
    hasMoved.current   = false;
    onDragStart?.(coords.xNorm, coords.yNorm);
  };

  const handlePointerMove = (e: PointerEvent<HTMLVideoElement>) => {
    if (!isDragging.current) return;
    const coords = getNormalized(e.clientX, e.clientY, true);
    if (!coords) return;
    hasMoved.current = true;
    onDragMove?.(coords.xNorm, coords.yNorm);
  };

  const handlePointerUp = (e: PointerEvent<HTMLVideoElement>) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    const coords = getNormalized(e.clientX, e.clientY, true);
    if (coords) onDragEnd?.(coords.xNorm, coords.yNorm);
  };

  const handlePointerCancel = (e: PointerEvent<HTMLVideoElement>) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    const coords = getNormalized(e.clientX, e.clientY, true);
    if (coords) onDragEnd?.(coords.xNorm, coords.yNorm);
  };

  const handleClick = (e: MouseEvent<HTMLVideoElement>) => {
    if (hasMoved.current) { hasMoved.current = false; return; }
    const coords = getNormalized(e.clientX, e.clientY);
    if (!coords) return;
    onTap?.(coords.xNorm, coords.yNorm);
  };

  return (
    <div
      style={{ width: containerSize.w, height: containerSize.h, flexShrink: 0 }}
      className={`relative overflow-hidden rounded-2xl shadow-xl ${className}`}
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        className="bg-black"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          touchAction: "none",
          userSelect: "none",
          display: "block",
        }}
      />

      <div className="pointer-events-none absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[10px] text-white">
        {deviceScreen
          ? `${deviceScreen.width}×${deviceScreen.height} device`
          : "waiting for device…"}
      </div>
    </div>
  );
}