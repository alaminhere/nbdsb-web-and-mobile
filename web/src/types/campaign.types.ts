import { ApiRes, ImageAsset } from "./index.types";

export type Campaign = {
  id: string;
  authorId: string;
  title: string;
  slug: string;
  content: string;
  image: ImageAsset | null;
  isFeatured: boolean;
  createdAt: string;
};

export type CampaignFilterQry = {
  page?: number;
  limit?: number;
  search?: string;
  completed?: boolean;
  upcoming?: boolean;
};

export type CampaignFilterRes = ApiRes<{
  campaigns: Campaign[];
  totalPage: number;
  totalItems: number;
  currentPage: number;
}>;

export type CampaignByIdApiRes = ApiRes<{
  campaign: Campaign;
}>;

export type CampaignByIdApiQry = {
  slug: string;
};

export type CreateCampaignReq = {
  title: string;
  content: string;
  image: ImageAsset | null;
  isFeatured: boolean;
};

export type UpdateCampReq = {
  id: string;
  title?: string;
  content?: string;
  image?: ImageAsset | null;
  isFeatured?: boolean;
};
