"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { socket } from "@/socket/socket";
import { setTyping } from "@/socket/chat";

type Timer = ReturnType<typeof setTimeout> | null;

export function useTyping(conversationId: string) {
  const [otherTyping, setOtherTyping] = useState(false);

  useEffect(() => {
    let hideTimer: Timer = null;

    const onStart = (p: { conversationId: string }) => {
      if (p.conversationId !== conversationId) return;
      setOtherTyping(true);
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setOtherTyping(false), 5000);
    };
    const onStop = (p: { conversationId: string }) => {
      if (p.conversationId !== conversationId) return;
      if (hideTimer) clearTimeout(hideTimer);
      setOtherTyping(false);
    };

    socket.on("typing:start", onStart);
    socket.on("typing:stop", onStop);
    return () => {
      if (hideTimer) clearTimeout(hideTimer);
      socket.off("typing:start", onStart);
      socket.off("typing:stop", onStop);
    };
  }, [conversationId]);

  const stopTimer = useRef<Timer>(null);
  const iAmTyping = useRef(false);

  const stopTyping = useCallback(() => {
    if (stopTimer.current) clearTimeout(stopTimer.current);
    if (iAmTyping.current) {
      iAmTyping.current = false;
      setTyping(conversationId, false);
    }
  }, [conversationId]);

  const startTyping = useCallback(() => {
    if (!iAmTyping.current) {
      iAmTyping.current = true;
      setTyping(conversationId, true);
    }
    if (stopTimer.current) clearTimeout(stopTimer.current);
    stopTimer.current = setTimeout(stopTyping, 2000);
  }, [conversationId, stopTyping]);

  useEffect(() => stopTyping, [stopTyping]);

  return { otherTyping, startTyping, stopTyping };
}
