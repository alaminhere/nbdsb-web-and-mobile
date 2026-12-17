"use client";

import { GoogleOAuthProvider } from "@react-oauth/google";
import config from "@/config/config";

export default function GoogleProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  console.log("Google Client ID:", config.google.webClientId);

  return (
    <GoogleOAuthProvider clientId={config.google.webClientId}>
      {children}
    </GoogleOAuthProvider>
  );
}
