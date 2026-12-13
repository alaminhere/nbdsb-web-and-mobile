import { z } from 'zod';

const id = z.string().trim().min(1).max(60);

export const messageSendSchema = z.object({
  conversationId: id,
  content: z.string().trim().min(1).max(20_000),
  clientId: z.string().trim().min(1).max(64),
});

export const conversationIdSchema = z.object({ conversationId: id });

export const ROOM_CHANNELS = [
  'donors',
  'blood-requests',
  'donations',
  'campaigns',
  'conversation',
  'blood-request',
  'donation',
  'campaign',
] as const;

export type RoomChannel = (typeof ROOM_CHANNELS)[number];

export const roomSchema = z.object({
  channel: z.enum(ROOM_CHANNELS),
  resourceId: id.optional(),
});
