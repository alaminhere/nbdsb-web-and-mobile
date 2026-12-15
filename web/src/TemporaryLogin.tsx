"use client";

import { useEffect, useRef } from "react";
import { useSignInMutation } from "./redux/feature/authApi";

export default function TemporaryLogin() {
  const [signIn, { isLoading, isSuccess, error }] = useSignInMutation();
  const hasAttempted = useRef(false);

  useEffect(() => {
    if (hasAttempted.current) return;
    hasAttempted.current = true;

    const fn = async () => {
      const sn = await signIn({
        identifier: "demo.superadmin@nbdsb.test",
        password: "Demo@123456",
      }).unwrap();
      console.log(sn);
    };
    fn();
  }, [signIn]);

  console.log("Loading:", isLoading);
  console.log("Success:", isSuccess);
  console.log("Error:", error);

  return null;
}
