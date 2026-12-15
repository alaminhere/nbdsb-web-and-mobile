import type { Tag } from "@/redux/tags";
import { SocketEvent } from "@/socket/socketEvents";

export const socketTagMap: Partial<Record<SocketEvent, Tag[]>> = {
  "message:new": ["Conversation", "Message"],
  "conversation:created": ["Conversation"],
  "conversation:deleted": ["Conversation"],
  "conversation:read": ["Conversation", "Message"],

  "notification:new": ["Notification"],
  "notification:read": ["Notification"],
  "notification:deleted": ["Notification"],

  "profile:updated": ["AuthUser", "Profile"],
  "user:updated": ["AuthUser", "Users"],

  "donor:created": ["Donor", "DonorList"],
  "donor:updated": ["Donor", "DonorList"],
  "donor:deleted": ["Donor", "DonorList"],

  "blood-request:created": [
    "BloodRequest",
    "BloodRequestList",
    "MyBloodRequests",
  ],
  "blood-request:updated": [
    "BloodRequest",
    "BloodRequestList",
    "MyBloodRequests",
  ],
  "blood-request:deleted": [
    "BloodRequest",
    "BloodRequestList",
    "MyBloodRequests",
  ],

  "donation:created": ["Donation", "DonationList", "MyDonations"],
  "donation:updated": ["Donation", "DonationList", "MyDonations"],
  "donation:deleted": ["Donation", "DonationList", "MyDonations"],

  "campaign:created": ["Campaign", "CampaignList"],
  "campaign:updated": ["Campaign", "CampaignList"],
  "campaign:deleted": ["Campaign", "CampaignList"],
};
