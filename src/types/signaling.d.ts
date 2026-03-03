export type SignalType = "offer" | "answer" | "ice-candidate";

export interface SignalingPayload {
  type: SignalType;
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}

export interface OfferPayload {
  type: "offer";
  sdp: string;
}

export interface AnswerPayload {
  type: "answer";
  sdp: string;
}

export interface IceCandidatePayload {
  type: "ice-candidate";
  candidate: string;
  sdpMid?: string | null;
  sdpMLineIndex?: number | null;
}

export type MqttSignalingMessage = OfferPayload | AnswerPayload | IceCandidatePayload;

export interface DeviceStatusMessage {
  deviceId: string;
  online: boolean;
  lastSeen?: string;
  metadata?: Record<string, unknown>;
}
