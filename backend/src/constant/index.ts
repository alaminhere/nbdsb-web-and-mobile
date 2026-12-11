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

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 8,
  MAX_LIMIT: 20,
} as const;

export const PASSWORD = {
  SALT_ROUNDS: 10,
} as const;

export const SOCKET_EVENTS = [
  'profile:updated',
  'user:updated',
  'user:deleted',
  'session:revoked',

  'donor:new',
  'donor:updated',
  'donor:deleted',

  'blood-request:new',
  'blood-request:updated',
  'blood-request:deleted',

  'donation:new',
  'donation:updated',
  'donation:deleted',
  'donation:liked',
  'donation:unliked',

  'campaign:new',
  'campaign:updated',
  'campaign:deleted',

  'conversation:new',
  'conversation:deleted',

  'notification:new',
] as const;

export const NOTIFICATION_TYPE = {
  new_request: 'new_blood_request',
  request_pending: 'blood_request_pending',
  request_approved: 'request_approved',
  request_rejected: 'request_rejected',
  new_campaign: 'new_campaign',
  new_message: 'new_message',
} as const;
export type SocketEvent = (typeof SOCKET_EVENTS)[number];
