import {
  CampaignByIdApiQry,
  CampaignByIdApiRes,
  CampaignFilterQry,
  CampaignFilterRes,
} from "@/types/campaign.types";
import baseApi from "./baseApi";

const campaignApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*-----------------------------------------*
     * Get All Campaigns
     *-----------------------------------------*/
    getCampaigns: builder.query<CampaignFilterRes, CampaignFilterQry>({
      query: ({ page, limit, search, completed, upcoming }) => {
        const params = new URLSearchParams();
        if (page) {
          params.set("page", page.toString());
        }
        if (limit) {
          params.set("limit", limit.toString());
        }
        if (search) {
          params.set("search", search);
        }
        if (completed !== undefined) {
          params.set("completed", completed.toString());
        }
        if (upcoming !== undefined) {
          params.set("upcoming", upcoming.toString());
        }
        return {
          url: `/campaigns?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["CampaignList"],
    }),

    /*-----------------------------------------*
     * Get Campaign By ID
     *-----------------------------------------*/
    getCampaignById: builder.query<CampaignByIdApiRes, CampaignByIdApiQry>({
      query: ({ id }) => ({
        url: `/campaigns/${id}`,
        method: "GET",
      }),
      providesTags: ["Campaign"],
    }),
  }),
});

export const { useGetCampaignsQuery, useGetCampaignByIdQuery } = campaignApi;

export default campaignApi;
