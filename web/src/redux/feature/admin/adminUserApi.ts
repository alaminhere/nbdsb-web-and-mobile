import {
  AdminUserByIdRes,
  AdminUsersQry,
  AdminUsersRes,
  UpdateUserStatus,
} from "@/types/user.types";
import baseApi from "../baseApi";
import { ApiRes } from "@/types/index.types";

export type AdminUserSessionsRes = ApiRes<unknown>;

/*-----------------------------------------*
 * Admin Users API
 *-----------------------------------------*/
const adminUserApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* Get All Users */
    getAdminUsers: builder.query<AdminUsersRes, AdminUsersQry>({
      query: ({ page, limit, search, role, status }) => {
        const params = new URLSearchParams();

        if (page) params.set("page", page.toString());
        if (limit) params.set("limit", limit.toString());
        if (search) params.set("search", search);
        if (role) params.set("role", role);
        if (status) params.set("status", status);

        return {
          url: `/admin/users?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Users"],
    }),

    /* Get User By ID */
    getAdminUserById: builder.query<AdminUserByIdRes, { id: string }>({
      query: ({ id }) => ({
        url: `/admin/users/${id}`,
        method: "GET",
      }),
      providesTags: ["Users"],
    }),

    /* Update User Role / Status */
    updateAdminUser: builder.mutation<ApiRes, UpdateUserStatus>({
      query: ({ id, ...body }) => ({
        url: `/admin/users/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Users"],
    }),

    /* Delete User */
    deleteAdminUser: builder.mutation<ApiRes, { id: string }>({
      query: ({ id }) => ({
        url: `/admin/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Users"],
    }),

    /* Get User Sessions */
    getAdminUserSessions: builder.query<AdminUserSessionsRes, { id: string }>({
      query: ({ id }) => ({
        url: `/admin/users/${id}/sessions`,
        method: "GET",
      }),
      providesTags: ["Users"],
    }),
  }),
});

export const {
  useGetAdminUsersQuery,
  useGetAdminUserByIdQuery,
  useUpdateAdminUserMutation,
  useDeleteAdminUserMutation,
  useGetAdminUserSessionsQuery,
} = adminUserApi;

export default adminUserApi;
