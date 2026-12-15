import { ApiRes, ImageAsset } from "./index.types";

type DonationFields = {
  donationDate: string;
  units: number;
  donationCount: number;
  coverImage: ImageAsset | null;
  place: string | null;
  note: string | null;
};

export type Donation = DonationFields & {
  id: string;
  donor: {
    id: string;
    name: string;
    phone: string;
    avatar: ImageAsset | null;
  };
  createdAt: string;
};

export type DonationQry = {
  page?: number;
  limit?: number;
};

export type DonationRes = ApiRes<{
  donations: Donation[];
  totalPage: number;
  totalItems: number;
  currentPage: number;
}>;

export type DonationByIdApiRes = ApiRes<{
  donation: Donation;
}>;

export type DonationByIdApiQry = {
  id: string;
};

export type CreateDonationReq = DonationFields;

export type UpdateDonationReq = {
  id: string;
} & Partial<DonationFields>;
