
import mqtt, { type MqttClient } from "mqtt";

let client: MqttClient | null = null;

export function getMqttClient(): MqttClient | null {
  return client;
}

export function setMqttClient(c: MqttClient | null): void {
  client = c;
}

export function createMqttClient(brokerUrl: string): MqttClient {
  if (client) {
    return client;
  }
  client = mqtt.connect(brokerUrl);
  return client;
}

export function disconnectMqtt(): void {
  if (client) {
    client.end();
    client = null;
  }
}
