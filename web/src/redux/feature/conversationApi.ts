import {
  ConversationByIdApiQry,
  ConversationRes,
  CreateConversationReq,
  MessagesRes,
} from "@/types/conversation.types";
import baseApi from "./baseApi";
import { ApiRes } from "@/types/index.types";

const conversationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*-----------------------------------------*
     * Get All Conversations
     *-----------------------------------------*/
    getConversations: builder.query<ConversationRes, void>({
      query: () => ({
        url: "/conversations",
        method: "GET",
      }),
      providesTags: ["Conversation"],
    }),

    /*-----------------------------------------*
     * Create Conversation
     *-----------------------------------------*/
    createConversation: builder.mutation<
      ConversationRes,
      CreateConversationReq
    >({
      query: (body) => ({
        url: "/conversations",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Conversation", "Message"],
    }),

    /*-----------------------------------------*
     * Get Conversation Messages
     *-----------------------------------------*/
    getConversationMessages: builder.query<MessagesRes, ConversationByIdApiQry>(
      {
        query: ({ id, limit, cursor }) => {
          const params = new URLSearchParams();

          if (limit) {
            params.set("limit", limit.toString());
          }

          if (cursor) {
            params.set("cursor", cursor);
          }

          return {
            url: `/conversations/${id}/messages?${params.toString()}`,
            method: "GET",
          };
        },
        providesTags: ["Message"],
      },
    ),

    /*-----------------------------------------*
     * Delete Conversation
     *-----------------------------------------*/
    deleteConversation: builder.mutation<ApiRes, { id: string }>({
      query: ({ id }) => ({
        url: `/conversations/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Conversation", "Message"],
    }),
  }),
});

export const {
  useGetConversationsQuery,
  useCreateConversationMutation,
  useGetConversationMessagesQuery,
  useDeleteConversationMutation,
} = conversationApi;

export default conversationApi;
