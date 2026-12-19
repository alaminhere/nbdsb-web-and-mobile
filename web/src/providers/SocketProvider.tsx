"use client";

import { ReactNode, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import baseApi from "@/redux/feature/baseApi";
import { socketTagMap } from "./socketTagMap";
import { socket } from "@/socket/socket";
import { resubscribeAll } from "@/socket/rooms";
import { clearLocalSession, isManualLogoutInProgress } from "@/socket/session";

type Props = {
  children: ReactNode;
  enabled: boolean;
  onSignedOut: () => void;
};

const SIGNED_OUT_EVENTS = [
  "session:revoked",
  "profile:deleted",
  "user:deleted",
];

const SocketProvider = ({ children, enabled, onSignedOut }: Props) => {
  const dispatch = useDispatch();

  const signedOutRef = useRef(onSignedOut);
  useEffect(() => {
    signedOutRef.current = onSignedOut;
  }, [onSignedOut]);

  useEffect(() => {
    if (!enabled) {
      if (socket.connected) socket.disconnect();
      return;
    }

    // refetch events: invalidate tags, RTK Query refetches the active queries
    const tagHandlers = Object.entries(socketTagMap).map(([event, tags]) => {
      const handler = () => {
        dispatch(baseApi.util.invalidateTags([...tags]));
      };
      socket.on(event, handler);
      return { event, handler };
    });

    const handleSignedOut = () => {
      if (isManualLogoutInProgress()) return;
      clearLocalSession(dispatch);
      signedOutRef.current();
    };
    SIGNED_OUT_EVENTS.forEach((event) => socket.on(event, handleSignedOut));

    //  every (re)connect: join the pages' rooms again
    const handleConnect = () => resubscribeAll();
    socket.on("connect", handleConnect);

    //  the server refused the connection (token expired, session revoked...)
    //    socket.active is false when socket.io will NOT retry by itself
    const handleConnectError = () => {
      if (!socket.active) handleSignedOut();
    };
    socket.on("connect_error", handleConnectError);
    socket.connect();

    return () => {
      tagHandlers.forEach(({ event, handler }) => socket.off(event, handler));
      SIGNED_OUT_EVENTS.forEach((event) => socket.off(event, handleSignedOut));
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.disconnect();
    };
  }, [enabled, dispatch]);

  return <>{children}</>;
};

export default SocketProvider;
