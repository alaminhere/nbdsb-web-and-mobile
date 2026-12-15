import {
  adminBloodFilterRes,
  AdminBloodRequestsQry,
  BloodReqApprovalReq,
  UpdateBloodReq,
} from "@/types/bloodRequest.types";
import baseApi from "../baseApi";
import { ApiRes } from "@/types/index.types";

/*-----------------------------------------*
 * Admin Blood Requests API
 *-----------------------------------------*/
const adminBloodRequestApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* Get All Blood Requests */
    getAdminBloodRequests: builder.query<
      adminBloodFilterRes,
      AdminBloodRequestsQry
    >({
      query: ({ page, limit, status, urgency, district, group }) => {
        const params = new URLSearchParams();

        if (page) params.set("page", page.toString());
        if (limit) params.set("limit", limit.toString());
        if (status) params.set("status", status);
        if (urgency) params.set("urgency", urgency);
        if (district) params.set("district", district);
        if (group) params.set("group", group);

        return {
          url: `/admin/blood-requests?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["BloodRequestList"],
    }),

    /* Update Blood Request */
    updateAdminBloodRequest: builder.mutation<ApiRes, UpdateBloodReq>({
      query: ({ id, ...body }) => ({
        url: `/admin/blood-requests/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["BloodRequest", "BloodRequestList", "MyBloodRequests"],
    }),

    /* Update Blood Request Status */
    AdminBloodReqApproval: builder.mutation<ApiRes, BloodReqApprovalReq>({
      query: ({ id, status, reason }) => ({
        url: `/admin/blood-requests/${id}/status`,
        method: "PATCH",
        body: { status, reason },
      }),
      invalidatesTags: ["BloodRequest", "BloodRequestList", "MyBloodRequests"],
    }),

    /* Delete Blood Request */
    deleteAdminBloodRequest: builder.mutation<ApiRes, { id: string }>({
      query: ({ id }) => ({
        url: `/admin/blood-requests/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["BloodRequest", "BloodRequestList", "MyBloodRequests"],
    }),
  }),
});

export const {
  useGetAdminBloodRequestsQuery,
  useUpdateAdminBloodRequestMutation,
  useAdminBloodReqApprovalMutation,
  useDeleteAdminBloodRequestMutation,
} = adminBloodRequestApi;

export default adminBloodRequestApi;
