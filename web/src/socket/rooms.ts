import { socket } from "./socket";

export type RoomPayload = {
  channel:
    | "donors"
    | "blood-requests"
    | "donations"
    | "campaigns"
    | "conversation"
    | "blood-request"
    | "donation"
    | "campaign";
  resourceId?: string;
};

const active = new Map<string, { payload: RoomPayload; count: number }>();
const keyOf = (p: RoomPayload) => `${p.channel}:${p.resourceId ?? ""}`;

/*-----------------------------------------*
 * subscribe to a room
 *-----------------------------------------*/
export function subscribeRoom(payload: RoomPayload) {
  const key = keyOf(payload);
  const entry = active.get(key);
  if (entry) {
    entry.count++;
    return;
  }
  active.set(key, { payload, count: 1 });
  if (socket.connected) {
    socket.emit("room:subscribe", payload);
  }
}

/*-----------------------------------------*
 * unsubscribe from a room
 *-----------------------------------------*/
export function unsubscribeRoom(payload: RoomPayload) {
  const key = keyOf(payload);
  const entry = active.get(key);

  if (!entry) return;
  entry.count--;
  if (entry.count > 0) return;
  active.delete(key);

  if (socket.connected) {
    socket.emit("room:unsubscribe", payload);
  }
}

/*-----------------------------------------*
 * resubscribe to all active rooms on reconnect
 *-----------------------------------------*/
export function resubscribeAll() {
  for (const { payload } of active.values()) {
    socket.emit("room:subscribe", payload);
  }
}

// TODO: Add logout functionality
/*-----------------------------------------*
 * clear all active room subscriptions
 *-----------------------------------------*/
export function clearAllRooms() {
  active.clear();
}
// const [signOut] = useSignOutMutation();
// const dispatch = useDispatch();
// const router = useRouter();

// const handleLogout = async () => {
//   try {
//     await signOut().unwrap();
//   } catch (e) {
//     if ((e as { status?: number }).status !== 401) return;
//   }
//   clearLocalSession(dispatch);
//   router.replace("/signin");
// };
