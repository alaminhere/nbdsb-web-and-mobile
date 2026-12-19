import { ApiRes } from "@/types/index.types";
import baseApi from "./baseApi";
import { contactForm } from "@/components/shared/form/ContactForm";

const contactApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    sendContactEmail: builder.mutation<ApiRes, contactForm>({
      query: (data) => ({
        url: "/contact",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const { useSendContactEmailMutation } = contactApi;
