import baseApi from "./baseApi";
import {
  CreateDonationReq,
  DonationByIdApiRes,
  DonationQry,
  DonationRes,
  UpdateDonationReq,
} from "@/types/bloodDonation.types";
import { ApiRes } from "@/types/index.types";

const donationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*-----------------------------------------*
     * Get All Donations
     *-----------------------------------------*/
    getDonations: builder.query<DonationRes, DonationQry>({
      query: ({ page, limit }) => {
        const params = new URLSearchParams();
        if (page) {
          params.set("page", page.toString());
        }
        if (limit) {
          params.set("limit", limit.toString());
        }
        return {
          url: `/donations?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["DonationList"],
    }),

    /*-----------------------------------------*
     * Get Donation By ID
     *-----------------------------------------*/
    getDonationById: builder.query<DonationByIdApiRes, { id: string }>({
      query: ({ id }) => ({
        url: `/donations/${id}`,
        method: "GET",
      }),
      providesTags: ["Donation"],
    }),

    /*-----------------------------------------*
     * Create Donation
     *-----------------------------------------*/
    createDonation: builder.mutation<ApiRes, CreateDonationReq>({
      query: (body) => ({
        url: "/donations",
        method: "POST",
        body,
      }),

      invalidatesTags: [
        "Donation",
        "DonationList",
        "MyDonations",
        "Donor",
        "DonorList",
      ],
    }),

    /*-----------------------------------------*
     * Update Donation
     *-----------------------------------------*/
    updateDonation: builder.mutation<ApiRes, UpdateDonationReq>({
      query: ({ id, ...body }) => ({
        url: `/donations/${id}`,
        method: "PATCH",
        body: { id, ...body },
      }),

      invalidatesTags: [
        "Donation",
        "DonationList",
        "MyDonations",
        "Donor",
        "DonorList",
      ],
    }),

    /*-----------------------------------------*
     * Delete Donation
     *-----------------------------------------*/
    deleteDonation: builder.mutation<ApiRes, { id: string }>({
      query: ({ id }) => ({
        url: `/donations/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: [
        "Donation",
        "DonationList",
        "MyDonations",
        "Donor",
        "DonorList",
      ],
    }),

    /*-----------------------------------------*
     * Get My Donations
     *-----------------------------------------*/

    getMyDonations: builder.query<DonationRes, DonationQry>({
      query: ({ page, limit }) => {
        const params = new URLSearchParams();
        if (page) {
          params.set("page", page.toString());
        }
        if (limit) {
          params.set("limit", limit.toString());
        }
        return {
          url: `/donations/me?${params.toString()}`,
          method: "GET",
        };
      },

      providesTags: ["MyDonations"],
    }),

    getDonationsByUserId: builder.query<
      DonationRes,
      DonationQry & { userId: string }
    >({
      query: ({ userId, page, limit }) => {
        const params = new URLSearchParams();

        if (page) params.set("page", page.toString());
        if (limit) params.set("limit", limit.toString());

        return {
          url: `/donations/user/${userId}?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["DonationList"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetDonationsQuery,
  useLazyGetDonationsQuery,
  useGetDonationByIdQuery,
  useCreateDonationMutation,
  useUpdateDonationMutation,
  useDeleteDonationMutation,
  useGetMyDonationsQuery,
  useLazyGetMyDonationsQuery,
  useGetDonationsByUserIdQuery,
} = donationApi;

export default donationApi;
