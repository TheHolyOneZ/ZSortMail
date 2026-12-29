import { type NamedAccount, useAccounts } from '@/lib/accounts';
import { cn } from '@/lib/cn';
import { stampColor } from '@/lib/ink';
import { useUi } from '@/lib/store';
import { Select } from '@/ui/Select';

export function AccountMark({
  account,
  size = 20,
  className,
}: {
  account: Pick<NamedAccount, 'name' | 'ink'>;
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none grid shrink-0 place-items-center rounded-full font-semibold text-on-stamp',
        className,
      )}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.5),
        lineHeight: 1,
        background: stampColor(account.ink),
      }}
    >
      {account.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function AccountPicker({
  label,
  className,
  size = 'sm',
}: {
  label: string;
  className?: string;
  size?: 'sm' | 'md';
}) {
  const { accounts, active } = useAccounts();
  const switchProfile = useUi((s) => s.switchProfile);
  if (accounts.length < 2 || !active) return null;
  return (
    <Select
      label={label}
      size={size}
      className={className}
      value={active.key}
      onChange={switchProfile}
      options={accounts.map((a) => ({
        value: a.key,
        label: a.name,
        hint: a.name === a.email ? undefined : a.email,
        leading: <AccountMark account={a} />,
      }))}
    />
  );
}

export function AccountInTitle() {
  const { accounts, active } = useAccounts();
  if (accounts.length < 2 || !active) return null;
  return (
    <span className="pointer-events-none flex min-w-0 items-center gap-1.5 border-s border-rule-strong ps-2.5 text-meta font-medium text-text">
      <AccountMark account={active} size={16} />
      <span dir="auto" className="truncate">
        {active.name}
      </span>
    </span>
  );
}
