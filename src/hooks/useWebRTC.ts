"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { signalingService } from "@/services/signaling.service";
import type { MqttSignalingMessage } from "@/types/signaling";

export interface DeviceScreen {
  width: number;
  height: number;
}

export interface UseWebRTCReturn {
  stream: MediaStream | null;
  error: string | null;
  connecting: boolean;
  deviceScreen: DeviceScreen | null;
  initiateConnection: () => void;
  disconnect: () => void;
  sendPointer: (kind: "tap" | "down" | "move" | "up", xNorm: number, yNorm: number) => void;
}

export function useWebRTC(deviceId: string): UseWebRTCReturn {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [deviceScreen, setDeviceScreen] = useState<DeviceScreen | null>(null);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dataChannelRef = useRef<RTCDataChannel | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const disconnect = useCallback(() => {
    unsubscribeRef.current?.();
    unsubscribeRef.current = null;
    dataChannelRef.current?.close();
    dataChannelRef.current = null;
    pcRef.current?.close();
    pcRef.current = null;
    setStream(null);
    setConnecting(false);
    setError(null);
  }, []);

  const sendPointer = useCallback(
    (kind: "tap" | "down" | "move" | "up", xNorm: number, yNorm: number) => {
      const dc = dataChannelRef.current;
      if (!dc || dc.readyState !== "open") {
        console.warn("[WebRTC] DataChannel not open, state:", dc?.readyState);
        return;
      }
      try {
        const buf = new ArrayBuffer(9);
        const view = new DataView(buf);
        const typeByte = { tap: 0, down: 1, move: 2, up: 3 }[kind];
        view.setUint8(0, typeByte);
        view.setFloat32(1, xNorm, false);
        view.setFloat32(5, yNorm, false);
        dc.send(buf);
      } catch (e) {
        console.error("[WebRTC] Failed to send pointer:", e);
      }
    },
    []
  );

  const initiateConnection = useCallback(() => {
    console.log("[WebRTC] initiateConnection for deviceId:", deviceId);
    if (!deviceId) { setError("Device ID is required"); return; }
    if (!signalingService.isConnected()) { setError("Not connected to MQTT"); return; }

    disconnect();
    setError(null);
    setConnecting(true);

    const iceServers: RTCIceServer[] = [
    ];
    const turnUri  = process.env.NEXT_PUBLIC_TURN_URI?.trim()        || "turn:192.168.1.84:3478";
    const turnUser = process.env.NEXT_PUBLIC_TURN_USERNAME?.trim()   || "magnaio";
    const turnCred = process.env.NEXT_PUBLIC_TURN_CREDENTIAL?.trim() || "supersecretpassword";
    iceServers.push({ urls: turnUri, username: turnUser, credential: turnCred });
    console.log("[WebRTC] ICE servers:", iceServers);

    const pc = new RTCPeerConnection({ iceServers });
    pcRef.current = pc;

    pc.addTransceiver("video", { direction: "recvonly" });

    const dc = pc.createDataChannel("remote_control", { ordered: true });
    dataChannelRef.current = dc;

    dc.onopen = () => console.log("[WebRTC] DataChannel open");
    dc.onclose = () => console.log("[WebRTC] DataChannel closed");
    dc.onerror = (e) => console.error("[WebRTC] DataChannel error:", e);
    dc.onmessage = (msg) => {
      if (typeof msg.data === "string") {
        try {
          const parsed = JSON.parse(msg.data);
          if (parsed.type === "screen_info" && parsed.width && parsed.height) {
            console.log("[WebRTC] Device screen dimensions received:", parsed.width, "x", parsed.height);
            setDeviceScreen({ width: parsed.width, height: parsed.height });
          }
        } catch {
          console.log("[WebRTC] DataChannel text (non-JSON):", msg.data);
        }
      } else {
        console.log("[WebRTC] DataChannel binary from Android (unexpected)");
      }
    };

    const unsub = signalingService.onSignalReceived(deviceId, async (signal: MqttSignalingMessage) => {
      console.log("[WebRTC] MQTT signal:", signal.type);
      try {
        if (signal.type === "answer" && signal.sdp) {
          await pc.setRemoteDescription({ type: "answer", sdp: signal.sdp });
          console.log("[WebRTC] Remote description set");
        } else if (signal.type === "ice-candidate" && signal.candidate) {
          await pc.addIceCandidate({
            candidate: signal.candidate,
            sdpMid: signal.sdpMid ?? undefined,
            sdpMLineIndex: signal.sdpMLineIndex ?? undefined,
          });
          console.log("[WebRTC] ICE candidate added");
        }
      } catch (e) {
        console.error("[WebRTC] Error handling signal:", e);
        setError(e instanceof Error ? e.message : "Signal error");
      }
    });
    unsubscribeRef.current = unsub;

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        signalingService.sendSignal(deviceId, {
          type: "ice-candidate",
          candidate: event.candidate.candidate,
          sdpMid: event.candidate.sdpMid ?? null,
          sdpMLineIndex: event.candidate.sdpMLineIndex ?? null,
        });
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log("[WebRTC] ICE state:", pc.iceConnectionState);
      if (pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed") {
        setConnecting(false);
      } else if (pc.iceConnectionState === "failed" || pc.iceConnectionState === "disconnected") {
        setError("ICE connection failed");
        setConnecting(false);
      }
    };

    pc.ontrack = (event) => {
      console.log("[WebRTC] ontrack:", event.track.kind, "streams:", event.streams.length);
      const s = event.streams[0] ?? new MediaStream([event.track]);
      setStream(s);
      setConnecting(false);
    };

    pc.createOffer()
      .then((offer) => pc.setLocalDescription(offer))
      .then(() => {
        const sdp = pc.localDescription?.sdp;
        if (!sdp) throw new Error("No local SDP");
        signalingService.sendOffer(deviceId, sdp);
        console.log("[WebRTC] Offer sent");
      })
      .catch((e) => {
        console.error("[WebRTC] Offer failed:", e);
        setError(e.message);
        setConnecting(false);
      });
  }, [deviceId, disconnect]);

  useEffect(() => () => disconnect(), [disconnect]);

  return { stream, error, connecting, deviceScreen, initiateConnection, disconnect, sendPointer };
}