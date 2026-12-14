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
};

// GET /users/me/sessions — সব logged-in device
export type SessionsRes = {
  message: string;
  success: boolean;
  data: {
    sessions: Session[];
  };
};
