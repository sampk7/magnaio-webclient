 
export const DEFAULT_RTC_CONFIG: RTCConfiguration = {
  iceServers: [
     
    {
      urls: 'turn:192.168.1.3:3478',
      username: 'magnaio',
      credential: 'supersecretpassword'
    }
  ],
};

export function getRtcConfiguration(overrides?: Partial<RTCConfiguration>): RTCConfiguration {
  return {
    ...DEFAULT_RTC_CONFIG,
    ...overrides,
  };
}

export function normalizeSignal(signal: { type?: string; sdp?: string; candidate?: string }) {
  if (signal.type === "offer" || signal.type === "answer") {
    return {
      type: signal.type as RTCSdpType,
      sdp: signal.sdp ?? "",
    };
  }
  if (signal.candidate) {
    return {
      candidate: signal.candidate,
      sdpMid: undefined,
      sdpMLineIndex: undefined,
    };
  }
  return null;
}
