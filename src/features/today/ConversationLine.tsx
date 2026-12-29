import { Star } from '@phosphor-icons/react';
import { useNavigate } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import type { ConversationRow } from '@/lib/bindings';
import { cn } from '@/lib/cn';
import { writeToPerson } from '@/lib/composer';
import { conversationMenu } from '@/lib/menus';
import { useUi } from '@/lib/store';
import { useContextMenu } from '@/ui/ContextMenu';
import { Stamp } from '@/ui/Stamp';

export function ConversationLine({
  row,
  meta,
  actions,
  leading,
  selected = false,
  onOpen,
}: {
  row: ConversationRow;
  meta: ReactNode;
  actions?: ReactNode;
  leading?: ReactNode;
  selected?: boolean;
  onOpen?: () => void;
}) {
  const navigate = useNavigate();
  const floating = useUi((s) => s.rowActions) === 'hover';
  const { onContextMenu, menu } = useContextMenu();
  const c = row.conversation;
  const unread = c.unread > 0;
  const personId = row.person_id;
  const open = () => {
    if (onOpen) return onOpen();
    if (personId === null) return;
    void navigate({
      to: '/people/$personId/c/$conversationId',
      params: { personId: String(personId), conversationId: String(c.id) },
    });
  };

  return (
    <li
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'group relative flex items-center gap-3 border-b border-rule',
        selected && 'bg-blue-wash',
        unread &&
          'before:pointer-events-none before:absolute before:inset-y-2 before:start-0 before:w-[3px] before:rounded-full before:bg-blue',
      )}
      onContextMenu={onContextMenu(() =>
        conversationMenu(c, {
          open,
          sender: personId === null ? undefined : { id: personId, name: row.person_name },
          writeTo:
            personId === null
              ? undefined
              : {
                  label: `Write a new message to ${row.person_name.split(' ')[0]}`,
                  run: () => void writeToPerson(personId, row.person_name),
                },
        }),
      )}
    >
      {leading}
      <button
        type="button"
        disabled={personId === null && !onOpen}
        onClick={open}
        className="flex min-w-0 flex-1 items-center gap-3 py-3 text-left transition-colors hover:bg-hover"
      >
        <Stamp
          name={row.person_name || '?'}
          ink={row.person_ink}
          kind={row.person_kind}
          size={36}
          favourite={row.person_vip}
        />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span
              dir="auto"
              className={cn('truncate text-body', unread ? 'font-semibold' : 'font-medium')}
            >
              {unread && <span className="sr-only">Unread. </span>}
              {row.person_name}
            </span>
            {c.starred && (
              <Star
                size={13}
                weight="fill"
                role="img"
                aria-label="Starred"
                className="shrink-0 self-center text-[#b7791f]"
              />
            )}
            <span
              className={cn(
                'ml-auto shrink-0 text-meta tabular',
                unread ? 'font-semibold text-text' : 'text-text-2',
              )}
            >
              {meta}
            </span>
          </span>
          <span
            dir="auto"
            className={cn(
              'block min-h-[1lh] truncate text-ui',
              unread ? 'font-semibold text-text' : 'text-text-2',
            )}
          >
            {c.subject}
          </span>
          <span dir="auto" className="block min-h-[1lh] truncate text-meta text-text-2">
            {c.snippet}
          </span>
        </span>
      </button>
      {actions &&
        (floating ? (
          <div
            className={cn(
              'absolute end-2 bottom-1.5 z-10 flex items-center gap-0.5 rounded-pop border border-rule-strong bg-sheet px-1 shadow-sheet',
              'pointer-events-none translate-x-1.5 opacity-0 transition-[opacity,translate] duration-[var(--dur-quick)] ease-[var(--ease-settle)]',
              'group-has-[:focus-visible]:pointer-events-auto group-has-[:focus-visible]:translate-x-0 group-has-[:focus-visible]:opacity-100',
              'group-has-[[aria-expanded=true]]:pointer-events-auto group-has-[[aria-expanded=true]]:translate-x-0 group-has-[[aria-expanded=true]]:opacity-100',
              'group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100',
            )}
          >
            {actions}
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-0.5 opacity-70 transition-opacity group-has-[:focus-visible]:opacity-100 group-hover:opacity-100">
            {actions}
          </div>
        ))}
      {menu}
    </li>
  );
}
