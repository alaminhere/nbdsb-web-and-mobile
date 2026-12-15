import { ApiRes } from "@/types/index.types";
import baseApi from "./baseApi";
import {
  CreateDonorProfileReq,
  DonorProfile,
  MyProfile,
  NotificationSettings,
  UpdateDonorProfileReq,
  UpdatePasswordReq,
  UpdateProfileReq,
} from "@/types/user.types";
import { Session } from "@/types/session.types";

const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*-----------------------------------------*
     * Get My Profile
     *-----------------------------------------*/
    getMyProfile: builder.query<ApiRes<MyProfile>, void>({
      query: () => ({
        url: "/users/me/profile",
        method: "GET",
      }),
      providesTags: ["Profile"],
    }),

    /*-----------------------------------------*
     * Update My Profile
     *-----------------------------------------*/
    updateMyProfile: builder.mutation<ApiRes, UpdateProfileReq>({
      query: (body) => ({
        url: "/users/me/profile",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Profile", "AuthUser"],
    }),

    /*-----------------------------------------*
     * Delete My Account
     *-----------------------------------------*/
    deleteMyAccount: builder.mutation<ApiRes, { password?: string }>({
      query: (body) => ({
        url: "/users/me",
        method: "DELETE",
        body,
      }),
      invalidatesTags: ["Profile", "AuthUser"],
    }),

    /*-----------------------------------------*
     * Update Password
     *-----------------------------------------*/
    updateMyPassword: builder.mutation<ApiRes, UpdatePasswordReq>({
      query: (body) => ({
        url: "/users/me/password",
        method: "PATCH",
        body,
      }),
    }),

    /*-----------------------------------------*
     * Get Notification Settings
     *-----------------------------------------*/
    getNotificationSettings: builder.query<ApiRes<NotificationSettings>, void>({
      query: () => ({
        url: "/users/me/notification-settings",
        method: "GET",
      }),
    }),

    /*-----------------------------------------*
     * Update Notification Settings
     *-----------------------------------------*/
    updateNotificationSettings: builder.mutation<
      ApiRes<NotificationSettings>,
      NotificationSettings
    >({
      query: (body) => ({
        url: "/users/me/notification-settings",
        method: "PATCH",
        body,
      }),
    }),

    /*-----------------------------------------*
     * Register Push Token
     *-----------------------------------------*/
    registerPushToken: builder.mutation<ApiRes, { token: string }>({
      query: (body) => ({
        url: "/users/me/push-token",
        method: "POST",
        body,
      }),
    }),

    /*-----------------------------------------*
     * Get My Sessions
     *-----------------------------------------*/
    getMySessions: builder.query<ApiRes<{ sessions: Session[] }>, void>({
      query: () => ({
        url: "/users/me/sessions",
        method: "GET",
      }),
    }),

    /*-----------------------------------------*
     * Revoke Specific Session
     *-----------------------------------------*/
    revokeSession: builder.mutation<ApiRes, { id: string }>({
      query: ({ id }) => ({
        url: `/users/me/sessions/${id}`,
        method: "DELETE",
      }),
    }),

    /*-----------------------------------------*
     * Revoke All Other Sessions
     *-----------------------------------------*/
    revokeOtherSessions: builder.mutation<ApiRes, void>({
      query: () => ({
        url: "/users/me/sessions",
        method: "DELETE",
      }),
    }),

    /*-----------------------------------------*
     * Get My Donor Profile
     *-----------------------------------------*/
    getMyDonorProfile: builder.query<ApiRes<DonorProfile | null>, void>({
      query: () => ({
        url: "/users/me/donor-profile",
        method: "GET",
      }),
      providesTags: ["Donor"],
    }),

    /*-----------------------------------------*
     * Create Donor Profile
     *-----------------------------------------*/
    createDonorProfile: builder.mutation<ApiRes, CreateDonorProfileReq>({
      query: (body) => ({
        url: "/users/me/donor-profile",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Donor", "DonorList"],
    }),

    /*-----------------------------------------*
     * Update Donor Profile
     *-----------------------------------------*/
    updateDonorProfile: builder.mutation<ApiRes, UpdateDonorProfileReq>({
      query: (body) => ({
        url: "/users/me/donor-profile",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Donor", "DonorList"],
    }),
  }),
});

export const {
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
  useDeleteMyAccountMutation,
  useUpdateMyPasswordMutation,
  useGetNotificationSettingsQuery,
  useUpdateNotificationSettingsMutation,
  useRegisterPushTokenMutation,
  useGetMySessionsQuery,
  useRevokeSessionMutation,
  useRevokeOtherSessionsMutation,
  useGetMyDonorProfileQuery,
  useCreateDonorProfileMutation,
  useUpdateDonorProfileMutation,
} = userApi;

export default userApi;
