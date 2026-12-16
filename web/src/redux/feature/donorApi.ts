import {
  DonorByIdApiRes,
  DonorsByFilterApiRes,
  DonorsByQueryApiQry,
} from "@/types/user.types";
import baseApi from "./baseApi";

const donorApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* Get Donors */
    getDonors: builder.query<DonorsByFilterApiRes, DonorsByQueryApiQry>({
      query: ({ group, name, division, district, page, limit }) => {
        const params = new URLSearchParams();
        if (group) params.set("group", group);
        if (name) params.set("name", name);
        if (division) params.set("division", division);
        if (district) params.set("district", district);
        if (page) params.set("page", page.toString());
        if (limit) params.set("limit", limit.toString());

        return {
          url: `/donors?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["DonorList"],
    }),

    /* Get Single Donor */
    getDonorById: builder.query<DonorByIdApiRes, string>({
      query: (id) => ({
        url: `/donors/${id}`,
        method: "GET",
      }),
      providesTags: ["Donor"],
    }),
  }),
});

export const { useGetDonorsQuery,useLazyGetDonorsQuery, useGetDonorByIdQuery } = donorApi;

export default donorApi;
