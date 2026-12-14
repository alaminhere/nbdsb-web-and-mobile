import { ImageAsset } from "./index.types";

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

export type CampaignFilterRes = {
  message: string;
  success: boolean;
  data: {
    campaigns: Campaign[];
    totalPage: number;
    totalItems: number;
    currentPage: number;
  };
};

export type CampaignByIdApiRes = {
  message: string;
  success: boolean;
  data: {
    campaign: Campaign;
  };
};

export type CampaignByIdApiQry = {
  id: string;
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
