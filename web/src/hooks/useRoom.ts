"use client";

import { RoomPayload, subscribeRoom, unsubscribeRoom } from "@/socket/rooms";
import { useEffect } from "react";

export function useRoom(channel: RoomPayload["channel"], resourceId?: string) {
  useEffect(() => {
    const payload: RoomPayload = resourceId
      ? { channel, resourceId }
      : { channel };
    subscribeRoom(payload);
    return () => unsubscribeRoom(payload);
  }, [channel, resourceId]);
}
