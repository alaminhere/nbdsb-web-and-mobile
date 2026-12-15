export type BloodGroup =
  | "A_POS"
  | "A_NEG"
  | "B_POS"
  | "B_NEG"
  | "O_POS"
  | "O_NEG"
  | "AB_POS"
  | "AB_NEG";

/** Text to show on screen: BLOOD_GROUP_LABEL[user.bloodGroup] -> "A+" */
export const BLOOD_GROUP_LABEL: Record<BloodGroup, string> = {
  A_POS: "A+",
  A_NEG: "A-",
  B_POS: "B+",
  B_NEG: "B-",
  O_POS: "O+",
  O_NEG: "O-",
  AB_POS: "AB+",
  AB_NEG: "AB-",
};
export type ImageAsset = {
  url: string;
  public_id: string;
};
export type Gender = "male" | "female" | "other";
export type UserRole = "user" | "moderator" | "admin" | "superAdmin";
export type UserStatus = "active" | "suspended" | "banned";
export type AuthCodeType = "email_verify" | "password_reset";
export type Urgency = "normal" | "urgent" | "critical";
export type RequestStatus =
  "pending" | "approved" | "rejected" | "completed" | "cancelled";
export type MessageStatus = "sending" | "sent" | "failed";

export type NotificationType =
  | "blood_request_pending" // -> admins and moderators
  | "request_approved" // -> requester
  | "request_rejected" // -> requester
  | "new_blood_request" // -> matching donors
  | "new_campaign" // -> all users
  | "new_message"; // -> the other person in a chat

export type ApiRes<T = unknown> = {
  message: string;
  success: boolean;
  data?: T;
};
