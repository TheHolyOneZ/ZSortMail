import { WarningCircle } from '@phosphor-icons/react';
import { Link, useRouterState } from '@tanstack/react-router';
import { GOOGLE_AUDIENCE } from '@/lib/googleClient';
import { useAppState, useSyncStatus } from '@/lib/queries';
import { ExternalLink } from '../features/onboarding/ExternalLink';
import { LinkGmail } from '../features/onboarding/LinkGmail';

export function SyncBanner() {
  const { data: statuses = [] } = useSyncStatus();
  const accounts = useAppState().data?.accounts ?? [];
  const path = useRouterState({ select: (s) => s.location.pathname });
  const stuck = statuses
    .filter((s) => s.phase === 'needs_link')
    .flatMap((s) => {
      const account = accounts.find((a) => a.id === s.account_id);
      return account && account.provider === 'gmail' ? [{ account, message: s.message }] : [];
    });
  const onAccounts = path === '/settings' || path === '/settings/accounts';
  if (stuck.length === 0 || onAccounts) return null;
  const expired = stuck.some(({ message }) => message?.includes('sign-in has expired'));
  return (
    <div
      role="status"
      aria-label="Gmail is not syncing"
      className="shrink-0 border-b border-rule-strong border-s-4 border-s-red bg-sheet px-6 py-3"
    >
      <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
        <WarningCircle size={22} weight="fill" className="mt-0.5 shrink-0 text-red" />
        <div className="min-w-0 flex-1">
          <p className="text-body font-semibold">
            {stuck.length === 1
              ? 'Gmail has stopped syncing'
              : `Gmail has stopped syncing for ${stuck.length} accounts`}
          </p>
          <ul className="mt-0.5 space-y-0.5 text-ui text-text-2">
            {stuck.map(({ account, message }) => (
              <li key={account.id}>
                <span dir="ltr" className="font-medium text-text">
                  {account.email}
                </span>
                {'. '}
                {message ?? 'Link this account again to keep syncing.'}
              </li>
            ))}
          </ul>
          <p className="mt-1 text-meta text-text-2">
            New mail is not coming in, and changes you make wait here until you link again. Your
            mail on this computer is safe.{' '}
            <Link
              to="/settings/$page"
              params={{ page: 'accounts' }}
              className="font-medium text-blue underline underline-offset-2"
            >
              Open Settings, Accounts
            </Link>
          </p>
          {expired && (
            <p className="mt-1 text-meta text-text-2">
              Happens every week? Your Google project is still in Testing, and Google ends those
              sign-ins after 7 days. On the Audience page press <b>Publish app</b>, then link again
              once. If Google keeps Publish app greyed out, Link again still works, it just lasts a
              week. <ExternalLink href={GOOGLE_AUDIENCE}>Open Audience</ExternalLink>
            </p>
          )}
        </div>
        <LinkGmail
          tone="desk"
          label="Link again"
          account={stuck.length === 1 ? stuck[0]?.account.email : undefined}
        />
      </div>
    </div>
  );
}
