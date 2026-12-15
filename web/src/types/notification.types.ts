import { ApiRes } from "./index.types";

export type BaseNotification = {
  id: string;
  userId: string;
  title: string;
  body: string | null;
  isRead: boolean;
  createdAt: string;
};

export type BloodRequestPendingNotification = BaseNotification & {
  type: "blood_request_pending";
  data: { requestId: string };
};

export type RequestApprovedNotification = BaseNotification & {
  type: "request_approved";
  data: { requestId: string };
};

export type RequestRejectedNotification = BaseNotification & {
  type: "request_rejected";
  data: { requestId: string; reason?: string };
};

export type NewBloodRequestNotification = BaseNotification & {
  type: "new_blood_request";
  data: { requestId: string };
};

export type NewCampaignNotification = BaseNotification & {
  type: "new_campaign";
  data: { campaignId: string };
};

export type NewMessageNotification = BaseNotification & {
  type: "new_message";
  data: { conversationId: string; messageId: string; senderId: string };
};

export type Notification =
  | BloodRequestPendingNotification
  | RequestApprovedNotification
  | RequestRejectedNotification
  | NewBloodRequestNotification
  | NewCampaignNotification
  | NewMessageNotification;

export type NotificationRes = ApiRes<{
  notifications: Notification[];
  unreadCount: number;
}>;

export type NotificationFilterQry = {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
};

export type UnreadNotificationCountRes = ApiRes<{
  count: number;
}>;
