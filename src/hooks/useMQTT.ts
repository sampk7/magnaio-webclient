"use client";

import { useCallback, useEffect, useState } from "react";
import { signalingService } from "@/services/signaling.service";
import { useDeviceStore } from "@/store/useDeviceStore";

const DEVICES_STATUS_TOPIC = "devices/status";

export interface UseMQTTOptions {
  brokerUrl: string;
  subscribeGlobalSignaling?: boolean;
}

export interface UseMQTTReturn {
  connected: boolean;
  error: string | null;
  status: "idle" | "connecting" | "connected" | "failed";
  isConnecting: boolean;
  connect: () => void;
  disconnect: () => void;
}

export function useMQTT(options: UseMQTTOptions): UseMQTTReturn {
  const { brokerUrl, subscribeGlobalSignaling = false } = options;
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
   const [status, setStatus] = useState<"idle" | "connecting" | "connected" | "failed">("idle");
  const setDevice = useDeviceStore((s) => s.setDevice);

  const connect = useCallback(() => {
    setError(null);
    setStatus("connecting");
    try {
      const client = signalingService.connect(brokerUrl);

      client.on("connect", () => {
        setConnected(true);
        setError(null);
        setStatus("connected");
        if (subscribeGlobalSignaling) {
          client.subscribe("signaling/+/forward");
        }
        client.subscribe(DEVICES_STATUS_TOPIC);
      });

      client.on("message", (topic, payload) => {
        if (topic === DEVICES_STATUS_TOPIC) {
          try {
            const msg = JSON.parse(payload.toString()) as {
              deviceId: string;
              online: boolean;
              lastSeen?: string;
              metadata?: Record<string, unknown>;
            };
            setDevice({
              id: msg.deviceId,
              online: msg.online,
              lastSeen: msg.lastSeen ?? new Date().toISOString(),
              metadata: msg.metadata,
            });
          } catch {
            // ignore
          }
        }
      });

      client.on("error", (err: Error) => {
        setError(err.message ?? "MQTT error");
        setStatus("failed");
      });

      client.on("close", () => {
        setConnected(false);
        setStatus("failed");
      });

      client.on("offline", () => {
        setConnected(false);
        setStatus("failed");
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to connect");
      setStatus("failed");
    }
  }, [brokerUrl, subscribeGlobalSignaling, setDevice]);

  const disconnect = useCallback(() => {
    signalingService.disconnect();
    setConnected(false);
    setError(null);
    setStatus("idle");
  }, []);

  useEffect(() => {
    connect();
  }, []);

  return { connected, error, status, isConnecting: status === "connecting", connect, disconnect };
}
