"use client";

import { GoogleLogin } from "@react-oauth/google";
import { useSignInByGoogleMutation } from "@/redux/feature/authApi";
import handleAlert from "./handleAlert";
import getApiErrorMessage from "./getApiErrorMessage";
import { useRouter } from "next/navigation";

export default function GoogleSignin() {
  const router = useRouter();
  const [signInByGoogle] = useSignInByGoogleMutation();

  const handleGoogleSuccess = async (credentialResponse: {
    credential?: string;
  }) => {
    try {
      const idToken = credentialResponse.credential;
      if (!idToken) return;
      const res = await signInByGoogle({ idToken }).unwrap();
      if (!res.success) return;
      handleAlert(res.success, res.message);
      router.replace("/dashboard");
    } catch (err) {
      handleAlert(false, getApiErrorMessage(err));
    }
  };

  return (
    <div className="mt-4 w-full">
      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={() => handleAlert(false, "Google login failed")}
        useOneTap={false}
        theme="outline"
        size="large"
        width="100%"
        text="continue_with"
        shape="rectangular"
        logo_alignment="center"
      />
    </div>
  );
}
