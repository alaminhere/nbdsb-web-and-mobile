import {
  Campaign,
  CreateCampaignReq,
  UpdateCampReq,
} from "@/types/campaign.types";
import baseApi from "../baseApi";
import { ApiRes } from "@/types/index.types";

/*-----------------------------------------*
 * Admin Campaigns API
 *-----------------------------------------*/
const adminCampaignApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* Create Campaign */
    createAdminCampaign: builder.mutation<
      ApiRes<{ campaign: Campaign }>,
      CreateCampaignReq
    >({
      query: (body) => ({
        url: "/admin/campaigns",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Campaign", "CampaignList"],
    }),

    /* Update Campaign */
    updateAdminCampaign: builder.mutation<ApiRes, UpdateCampReq>({
      query: ({ id, ...body }) => ({
        url: `/admin/campaigns/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Campaign", "CampaignList"],
    }),

    /* Delete Campaign */
    deleteAdminCampaign: builder.mutation<ApiRes, { id: string }>({
      query: ({ id }) => ({
        url: `/admin/campaigns/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Campaign", "CampaignList"],
    }),
  }),
});

export const {
  useCreateAdminCampaignMutation,
  useUpdateAdminCampaignMutation,
  useDeleteAdminCampaignMutation,
} = adminCampaignApi;

export default adminCampaignApi;
