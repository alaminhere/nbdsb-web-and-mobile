import { ImageAsset } from "./index.types";

export type Donation = {
  id: string;
  donor: {
    id: string;
    name: string;
    phone: string;
  };
  donationDate: string;
  likeCount: number;

  units: number;
  donationCount: number;
  coverImage: ImageAsset | null;
  place: string | null;
  note: string | null;
  createdAt: string;
};

export type DonationLike = {
  id: string;
  donationId: string;
  userId: string;
  createdAt: string;
};

export type LikeResult = {
  liked: boolean;
  likeCount: number;
};

// blood donation page

export type DonationFilterQry = {
  page?: number;
  limit?: number;
};

export type DonationFilterRes = {
  message: string;
  success: boolean;
  data: {
    donations: Donation[];
    totalPage: number;
    totalItems: number;
    currentPage: number;
  };
};

export type DonationByIdApiRes = {
  message: string;
  success: boolean;
  data: {
    donation: Donation;
  };
};
export type DonationByIdApiQry = {
  id: string;
};

export type ApiRes = {
  message: string;
  success: boolean;
};

export type CreateDonationReq = {
  donationDate: string;
  units: number;
  donationCount: number;
  coverImage: ImageAsset | null;
  place: string | null;
  note: string | null;
};

export type UpdateDonationReq = {
  id: string;
  donationDate?: string;
  units?: number;
  donationCount?: number;
  coverImage?: ImageAsset | null;
  place?: string | null;
  note?: string | null;
};
