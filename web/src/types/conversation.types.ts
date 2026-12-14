import { ImageAsset, MessageStatus } from "./index.types";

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
  clientId?: string;
  sender: {
    id: string;
    name: string;
  };
  status: MessageStatus; // "sending" | "sent" | "failed";
};
export type MessageSent = {
  conversationId: string;
  content: string;
  clientId: string;
};
