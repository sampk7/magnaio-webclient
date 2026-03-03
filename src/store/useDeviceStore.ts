
import { create } from "zustand";

export interface Device {
  id: string;
  online: boolean;
  lastSeen: string;
  label?: string;
  metadata?: Record<string, unknown>;
}

interface DeviceStore {
  devices: Record<string, Device>;
  setDevice: (device: Device) => void;
  setDevices: (devices: Device[]) => void;
  setOnline: (deviceId: string, online: boolean) => void;
  getDevice: (deviceId: string) => Device | undefined;
  onlineDeviceIds: () => string[];
}

export const useDeviceStore = create<DeviceStore>((set, get) => ({
  devices: {},

  setDevice: (device) =>
    set((state) => ({
      devices: {
        ...state.devices,
        [device.id]: {
          ...device,
          lastSeen: device.lastSeen ?? new Date().toISOString(),
        },
      },
    })),

  setDevices: (devices) =>
    set({
      devices: devices.reduce<Record<string, Device>>((acc, d) => {
        acc[d.id] = { ...d, lastSeen: d.lastSeen ?? new Date().toISOString() };
        return acc;
      }, {}),
    }),

  setOnline: (deviceId, online) =>
    set((state) => ({
      devices: {
        ...state.devices,
        [deviceId]: {
          ...state.devices[deviceId],
          id: deviceId,
          online,
          lastSeen: new Date().toISOString(),
        },
      },
    })),

  getDevice: (deviceId) => get().devices[deviceId],

  onlineDeviceIds: () =>
    Object.entries(get().devices)
      .filter(([, d]) => d.online)
      .map(([id]) => id),
}));
