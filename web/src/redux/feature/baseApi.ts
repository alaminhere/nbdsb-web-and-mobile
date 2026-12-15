import config from "@/config/config";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { TAGS } from "../tags";

const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: config.nextPublicApiUrl,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "x-client-type": "web",
    },
  }),
  tagTypes: TAGS,
  endpoints: () => ({}),
});

export default baseApi;
