import type { MessageView } from '@/lib/bindings';

export function openingMessage(
  messages: Pick<MessageView, 'id' | 'unread'>[],
): { id: number; first: boolean } | null {
  const unread = messages.findIndex((m) => m.unread);
  const at = unread >= 0 ? unread : messages.length - 1;
  const message = messages[at];
  return message ? { id: message.id, first: at === 0 } : null;
}
