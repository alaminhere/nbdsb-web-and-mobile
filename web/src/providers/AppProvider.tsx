"use client";

import { ReactNode, useCallback } from "react";
import { useRouter } from "next/navigation";
import SocketProvider from "./SocketProvider";
import { useGetMeQuery } from "@/redux/feature/authApi";

export default function AppProviders({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data } = useGetMeQuery();
  const isLoggedIn = !!data?.data;
  const onSignedOut = useCallback(() => router.replace("/signin"), [router]);

  return (
    <SocketProvider enabled={isLoggedIn} onSignedOut={onSignedOut}>
      {children}
    </SocketProvider>
  );
}
