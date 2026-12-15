import { socket } from "./socket";
import { Message } from "@/types/conversation.types";

export const newClientId = () => crypto.randomUUID();

type SendResult = { ok: true; message: Message } | { ok: false; error: string };

/*-----------------------------------------*
 * send a message with acknowledgement
 *-----------------------------------------*/
export function sendMessage(
  conversationId: string,
  content: string,
  clientId: string = newClientId(),
): Promise<SendResult> {
  return new Promise((resolve) => {
    socket
      .timeout(8000)
      .emit(
        "message:send",
        { conversationId, content, clientId },
        (err: Error | null, ack: SendResult) =>
          resolve(err ? { ok: false, error: "timeout" } : ack),
      );
  });
}

/*-----------------------------------------*
 * mark a conversation as read
 *-----------------------------------------*/
export function markConversationRead(conversationId: string) {
  socket.emit("conversation:read", { conversationId });
}

/*-----------------------------------------*
 * update conversation typing status
 *-----------------------------------------*/
export function setTyping(conversationId: string, typing: boolean) {
  socket.emit(typing ? "typing:start" : "typing:stop", { conversationId });
}
