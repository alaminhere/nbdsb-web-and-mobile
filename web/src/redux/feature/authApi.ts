import baseApi from "./baseApi";
import {
  AuthUser,
  ForgotPasswordReq,
  GoogleSigninInput,
  ResetPasswordReq,
  SignInReq,
  SignUpReq,
  VerifyReq,
} from "@/types/auth.types";
import { ApiRes } from "@/types/index.types";

/*-----------------------------------------*
 * auth api endpoints
 *-----------------------------------------*/
const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /*-----------------------------------------*
     * sign up
     *-----------------------------------------*/
    signUp: build.mutation<ApiRes, SignUpReq>({
      query: (body) => ({
        url: "/auth/signup",
        method: "POST",
        body,
      }),
    }),

    /*-----------------------------------------*
     * verify signup otp
     *-----------------------------------------*/
    verifySignup: build.mutation<ApiRes, VerifyReq>({
      query: (body) => ({
        url: "/auth/verify-signup",
        method: "POST",
        body,
      }),
      invalidatesTags: ["AuthUser"],
    }),

    /*-----------------------------------------*
     * sign in
     *-----------------------------------------*/
    signIn: build.mutation<ApiRes, SignInReq>({
      query: (body) => ({
        url: "/auth/signin",
        method: "POST",
        body,
      }),
      invalidatesTags: ["AuthUser"],
    }),

    /*-----------------------------------------*
     * sign out
     *-----------------------------------------*/
    signOut: build.mutation<ApiRes, void>({
      query: () => ({
        url: "/auth/signout",
        method: "POST",
      }),
    }),

    /*-----------------------------------------*
     * get authenticated user
     *-----------------------------------------*/
    getMe: build.query<ApiRes<AuthUser>, void>({
      query: () => "/auth/me",
      providesTags: ["AuthUser"],
    }),

    /*-----------------------------------------*
     * forgot password
     *-----------------------------------------*/
    forgotPassword: build.mutation<ApiRes, ForgotPasswordReq>({
      query: (body) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body,
      }),
    }),

    /*-----------------------------------------*
     * verify password reset otp
     *-----------------------------------------*/
    verifyForgotPassword: build.mutation<ApiRes, VerifyReq>({
      query: (body) => ({
        url: "/auth/verify-forgot-password",
        method: "POST",
        body,
      }),
    }),

    /*-----------------------------------------*
     * reset password
     *-----------------------------------------*/
    resetPassword: build.mutation<ApiRes, ResetPasswordReq>({
      query: (body) => ({
        url: "/auth/reset-password",
        method: "POST",
        body,
      }),
    }),

    /*-----------------------------------------*
     * sign in
     *-----------------------------------------*/
    signInByGoogle: build.mutation<ApiRes, GoogleSigninInput>({
      query: (body) => ({
        url: "/auth/google",
        method: "POST",
        body,
      }),
      invalidatesTags: ["AuthUser"],
    }),
  }),
});

/*-----------------------------------------*
 * export auth api hooks
 *-----------------------------------------*/
export const {
  useSignUpMutation,
  useVerifySignupMutation,
  useSignInMutation,
  useSignOutMutation,
  useGetMeQuery,
  useLazyGetMeQuery,
  useForgotPasswordMutation,
  useVerifyForgotPasswordMutation,
  useResetPasswordMutation,
  useSignInByGoogleMutation,
} = authApi;

export default authApi;
