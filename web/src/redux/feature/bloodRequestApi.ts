import {
  BloodFilterQry,
  BloodFilterRes,
  BloodReqByIdApiRes,
  cancelMyBloodRequestReq,
  CreateBloodReq,
  MyBloodRequestsApiRes,
  MyBloodRequestsQuery,
  UpdateBloodReq,
} from "@/types/bloodRequest.types";
import baseApi from "./baseApi";
import { ApiRes } from "@/types/index.types";

const bloodRequestApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*-----------------------------------------*
     * Get Blood Requests
     *-----------------------------------------*/

    getBloodRequests: builder.query<BloodFilterRes, BloodFilterQry>({
      query: ({ urgency, group, division, district, page, limit }) => {
        const params = new URLSearchParams();
        if (urgency) {
          params.set("urgency", urgency);
        }
        if (group) {
          params.set("group", group);
        }
        if (division) {
          params.set("division", division);
        }
        if (district) {
          params.set("district", district);
        }
        if (district) {
          params.set("district", district);
        }
        if (page) {
          params.set("page", page.toString());
        }
        if (limit) {
          params.set("limit", limit.toString());
        }

        return {
          url: `/blood-requests?${params.toString()}`,
          method: "GET",
        };
      },

      providesTags: ["BloodRequestList"],
    }),

    /*-----------------------------------------*
     * Get Blood Request By ID
     *-----------------------------------------*/

    getBloodRequestById: builder.query<BloodReqByIdApiRes, { id: string }>({
      query: ({ id }) => ({
        url: `/blood-requests/${id}`,
        method: "GET",
      }),
      providesTags: ["BloodRequest"],
    }),

    /*-----------------------------------------*
     * Create Blood Request
     *-----------------------------------------*/

    createBloodRequest: builder.mutation<ApiRes, CreateBloodReq>({
      query: (body) => ({
        url: "/blood-requests",
        method: "POST",
        body,
      }),
      invalidatesTags: ["BloodRequest", "BloodRequestList", "MyBloodRequests"],
    }),

    /*-----------------------------------------*
     * Update Blood Request
     *-----------------------------------------*/

    updateBloodRequest: builder.mutation<ApiRes, UpdateBloodReq>({
      query: ({ id, ...body }) => ({
        url: `/blood-requests/${id}`,
        method: "PATCH",
        body: { id, ...body },
      }),
      invalidatesTags: ["BloodRequest", "BloodRequestList", "MyBloodRequests"],
    }),

    /*-----------------------------------------*
     * Update My Blood Request Status
     *-----------------------------------------*/
    cancelMyBloodRequest: builder.mutation<ApiRes, cancelMyBloodRequestReq>({
      query: ({ id, status }) => ({
        url: `/blood-requests/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["BloodRequest", "BloodRequestList", "MyBloodRequests"],
    }),
    /*-----------------------------------------*
     * Delete Blood Request
     *-----------------------------------------*/

    deleteBloodRequest: builder.mutation<ApiRes, { id: string }>({
      query: ({ id }) => ({
        url: `/blood-requests/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["BloodRequest", "BloodRequestList", "MyBloodRequests"],
    }),

    /*-----------------------------------------*
     * Get My Blood Requests
     *-----------------------------------------*/

    getMyBloodRequests: builder.query<
      MyBloodRequestsApiRes,
      MyBloodRequestsQuery
    >({
      query: ({ urgency, group, division, district, page, limit, status }) => {
        const params = new URLSearchParams();
        if (urgency) {
          params.set("urgency", urgency);
        }
        if (status) {
          params.set("status", status);
        }
        if (group) {
          params.set("group", group);
        }
        if (division) {
          params.set("division", division);
        }
        if (district) {
          params.set("district", district);
        }
        if (district) {
          params.set("district", district);
        }
        if (page) {
          params.set("page", page.toString());
        }
        if (limit) {
          params.set("limit", limit.toString());
        }
        return {
          url: `/blood-requests/me?${params.toString()}`,
          method: "GET",
        };
      },

      providesTags: ["MyBloodRequests"],
    }),

    getUserBloodRequests: builder.query<
      BloodFilterRes,
      MyBloodRequestsQuery & { userId: string }
    >({
      query: ({ userId, page, limit }) => {
        const params = new URLSearchParams();

        if (page) params.set("page", page.toString());
        if (limit) params.set("limit", limit.toString());

        return {
          url: `/blood-requests/user/${userId}?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["BloodRequestList"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetBloodRequestsQuery,
  useLazyGetBloodRequestsQuery,
  useGetBloodRequestByIdQuery,
  useCreateBloodRequestMutation,
  useCancelMyBloodRequestMutation,
  useUpdateBloodRequestMutation,
  useDeleteBloodRequestMutation,
  useGetUserBloodRequestsQuery,
  useGetMyBloodRequestsQuery,
  useLazyGetMyBloodRequestsQuery,
} = bloodRequestApi;

export default bloodRequestApi;
