export type Session = {
  id: string;
  userId: string;
  deviceId: string;
  clientType: "web" | "mobile" | string;
  deviceName: string | null;
  ip: string | null;
  pushToken: string | null;
  pushEnabled: boolean;
  revokedAt: string | null;
  lastActiveAt: string;
  createdAt: string;
  isCurrent?: boolean;
};
