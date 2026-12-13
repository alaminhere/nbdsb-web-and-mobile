import type { ServerToClientEvents } from '../types/socket.types.js';

export const COOKIE_NAMES = {
  AUTH: 'auth_token',
  VERIFY: 'verify_token',
  FORGOT: 'forgot_password_token',
  DEVICEID: 'device_id',
} as const;

export const VERIFICATION = {
  CODE_EXPIRES_SECONDS: 30 * 60,
  CODE_LENGTH: 6,
} as const;

export const PASSWORD = {
  SALT_ROUNDS: 10,
} as const;

export const ROOMS = {
  admins: 'admins',
  moderators: 'moderators',

  donors: 'donors:public',
  bloodRequests: 'blood-requests:public',
  donations: 'donations:public',
  campaigns: 'campaigns:public',

  user: (id: string) => `user:${id}`,
  session: (id: string) => `session:${id}`,
  conversation: (id: string) => `conversation:${id}`,
  bloodRequest: (id: string) => `blood-request:${id}`,
  donation: (id: string) => `donation:${id}`,
  campaign: (id: string) => `campaign:${id}`,
} as const;

export const SOCKET_EVENTS = {
  message: { new: 'message:new' },
  conversation: {
    created: 'conversation:created',
    deleted: 'conversation:deleted',
    read: 'conversation:read',
  },
  typing: { start: 'typing:start', stop: 'typing:stop' },
  notification: {
    new: 'notification:new',
    read: 'notification:read',
    deleted: 'notification:deleted',
  },
  session: { revoked: 'session:revoked' },
  profile: { updated: 'profile:updated', deleted: 'profile:deleted' },
  user: { updated: 'user:updated', deleted: 'user:deleted' },
  donor: {
    created: 'donor:created',
    updated: 'donor:updated',
    deleted: 'donor:deleted',
  },
  bloodRequest: {
    created: 'blood-request:created',
    updated: 'blood-request:updated',
    deleted: 'blood-request:deleted',
  },
  donation: {
    created: 'donation:created',
    updated: 'donation:updated',
    deleted: 'donation:deleted',
  },
  campaign: {
    created: 'campaign:created',
    updated: 'campaign:updated',
    deleted: 'campaign:deleted',
  },
} as const satisfies Record<string, Record<string, keyof ServerToClientEvents>>;

type Groups = typeof SOCKET_EVENTS;
type EventName = {
  [G in keyof Groups]: Groups[G][keyof Groups[G]];
}[keyof Groups];

export const NOTIFICATION_TYPE = {
  new_request: 'new_blood_request',
  request_pending: 'blood_request_pending',
  request_approved: 'request_approved',
  request_rejected: 'request_rejected',
  new_campaign: 'new_campaign',
  new_message: 'new_message',
} as const;
