import {
  DonationQry,
  DonationRes,
  UpdateDonationReq,
} from "@/types/bloodDonation.types";
import baseApi from "../baseApi";
import { ApiRes } from "@/types/index.types";

/*-----------------------------------------*
 * Admin Donations API
 *-----------------------------------------*/
const adminDonationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* Get All Donations */
    getAdminDonations: builder.query<DonationRes, DonationQry>({
      query: ({ page, limit }) => {
        const params = new URLSearchParams();
        if (page) {
          params.set("page", page.toString());
        }
        if (limit) {
          params.set("limit", limit.toString());
        }
        return {
          url: `/admin/donations?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["DonationList"],
    }),

    /* Update Donation */
    updateAdminDonation: builder.mutation<ApiRes, UpdateDonationReq>({
      query: ({ id, ...body }) => ({
        url: `/admin/donations/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Donation", "DonationList", "MyDonations"],
    }),

    /* Delete Donation */
    deleteAdminDonation: builder.mutation<ApiRes, { id: string }>({
      query: ({ id }) => ({
        url: `/admin/donations/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Donation", "DonationList", "MyDonations"],
    }),
  }),
});

export const {
  useGetAdminDonationsQuery,
  useUpdateAdminDonationMutation,
  useDeleteAdminDonationMutation,
} = adminDonationApi;

export default adminDonationApi;
