import { ApiRes } from "@/types/index.types";
import baseApi from "./baseApi";
import {
  NotificationFilterQry,
  NotificationRes,
  UnreadNotificationCountRes,
} from "@/types/notification.types";

const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*-----------------------------------------*
     * Get All Notifications
     *-----------------------------------------*/
    getNotifications: builder.query<NotificationRes, NotificationFilterQry>({
      query: ({ page, limit, unreadOnly }) => {
        const params = new URLSearchParams();

        if (page) {
          params.set("page", page.toString());
        }

        if (limit) {
          params.set("limit", limit.toString());
        }

        if (unreadOnly !== undefined) {
          params.set("unreadOnly", unreadOnly.toString());
        }

        return {
          url: `/notifications?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Notification"],
    }),

    /*-----------------------------------------*
     * Get Unread Notification Count
     *-----------------------------------------*/
    getUnreadNotificationCount: builder.query<UnreadNotificationCountRes, void>(
      {
        query: () => ({
          url: "/notifications/unread-count",
          method: "GET",
        }),
        providesTags: ["Notification"],
      },
    ),

    /*-----------------------------------------*
     * Mark Notification As Read
     *-----------------------------------------*/
    markNotificationAsRead: builder.mutation<ApiRes, { id: string }>({
      query: ({ id }) => ({
        url: `/notifications/${id}/read`,
        method: "PATCH",
      }),
      invalidatesTags: ["Notification"],
    }),

    /*-----------------------------------------*
     * Mark All Notifications As Read
     *-----------------------------------------*/
    markAllNotificationsAsRead: builder.mutation<ApiRes, void>({
      query: () => ({
        url: "/notifications/read-all",
        method: "PATCH",
      }),
      invalidatesTags: ["Notification"],
    }),

    /*-----------------------------------------*
     * Delete Notification
     *-----------------------------------------*/
    deleteNotification: builder.mutation<ApiRes, { id: string }>({
      query: ({ id }) => ({
        url: `/notifications/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Notification"],
    }),

    /*-----------------------------------------*
     * Delete All Notifications
     *-----------------------------------------*/
    deleteAllNotifications: builder.mutation<ApiRes, void>({
      query: () => ({
        url: "/notifications",
        method: "DELETE",
      }),
      invalidatesTags: ["Notification"],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadNotificationCountQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useDeleteNotificationMutation,
  useDeleteAllNotificationsMutation,
} = notificationApi;

export default notificationApi;
