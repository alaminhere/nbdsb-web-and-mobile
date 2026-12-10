import type { Prisma } from '../../generated/prisma/client.js';

export const messageSelect = {
  id: true,
  conversationId: true,
  senderId: true,
  content: true,
  createdAt: true,
  clientId: true,
  sender: { select: { id: true, name: true } },
} satisfies Prisma.MessageSelect;

type MessageRow = Prisma.MessageGetPayload<{ select: typeof messageSelect }>;
export const toMessageDto = (m: MessageRow) => ({
  id: m.id,
  conversationId: m.conversationId,
  senderId: m.senderId,
  content: m.content,
  createdAt: m.createdAt.toISOString(),
  clientId: m.clientId ?? m.id,
  sender: m.sender,
  status: 'sent' as const,
});
