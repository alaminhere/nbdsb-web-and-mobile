export const TAGS = [
  "AuthUser",
  "Profile",
  "Users",
  "Session",
  "Donor",
  "DonorList",
  "BloodRequest",
  "BloodRequestList",
  "MyBloodRequests",
  "Donation",
  "DonationList",
  "MyDonations",
  "Campaign",
  "CampaignList",
  "Conversation",
  "Message",
  "Notification",
] as const;

export type Tag = (typeof TAGS)[number];
