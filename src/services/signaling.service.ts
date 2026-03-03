

import mqtt, { type MqttClient } from "mqtt";
import type { MqttSignalingMessage } from "@/types/signaling";

const RECEIVE_TOPIC = (deviceId: string) => `signaling/${deviceId}/receive`;
const FORWARD_TOPIC = (deviceId: string) => `signaling/${deviceId}/forward`;

class SignalingService {
  private client: MqttClient | null = null;
  private messageHandler: ((topic: string, payload: Buffer) => void) | null = null;

  connect(brokerUrl: string): MqttClient {
    if (this.client?.connected) {
      return this.client;
    }
    this.client = mqtt.connect(brokerUrl);
    return this.client;
  }

  disconnect(): void {
    if (this.client) {
      this.client.end();
      this.client = null;
    }
    this.messageHandler = null;
  }

  isConnected(): boolean {
    return this.client?.connected ?? false;
  }

  requestScreenShare(deviceId: string): void {
    const payload = JSON.stringify({ type: "request_screen_share" });
    this.client?.publish(RECEIVE_TOPIC(deviceId), payload);
  }

  sendOffer(deviceId: string, sdp: string): void {
    const payload = JSON.stringify({ type: "offer", sdp });
    this.client?.publish(RECEIVE_TOPIC(deviceId), payload);
  }

  sendSignal(deviceId: string, message: MqttSignalingMessage): void {
    this.client?.publish(RECEIVE_TOPIC(deviceId), JSON.stringify(message));
  }

  onSignalReceived(deviceId: string, callback: (signal: MqttSignalingMessage) => void): () => void {
    const topic = FORWARD_TOPIC(deviceId);
    this.client?.subscribe(topic);

    const handler = (t: string, m: Buffer) => {
      if (t === topic) {
        try {
          callback(JSON.parse(m.toString()) as MqttSignalingMessage);
        } catch {
        }
      }
    };

    this.client?.on("message", handler);

    return () => {
      this.client?.off("message", handler);
      this.client?.unsubscribe(topic);
    };
  }
}

export const signalingService = new SignalingService();
