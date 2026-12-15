import { ApiRes, ImageAsset, MessageStatus } from "./index.types";

export type Conversation = {
  id: string;
  otherUser: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    avatar: ImageAsset | null;
  };
  lastMessageAt: string | null;
  lastMessage: string | null;
  unreadCount: number;
  createdAt: string;
};

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  clientId: string;
  sender: {
    id: string;
    name: string;
  };
  status: MessageStatus;
};
export type MessageSent = {
  conversationId: string;
  content: string;
  clientId: string;
};

export type ConversationRes = ApiRes<{
  conversations: Conversation[];
}>;

export type CreateConversationReq = {
  userId: string;
};

export type MessagesRes = ApiRes<{
  messages: Message[];
  nextCursor: string | null;
  hasMore: boolean;
}>;


export type ConversationByIdApiQry = {
  id: string;
  limit?: number;
  cursor?: string;
};