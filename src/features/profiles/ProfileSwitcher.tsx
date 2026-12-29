import { useAccounts } from '@/lib/accounts';
import { useUi } from '@/lib/store';
import { AccountMark, AccountPicker } from './AccountMark';

export function ProfileSwitcher({ open }: { open: boolean }) {
  const { accounts, active } = useAccounts();
  const switchProfile = useUi((s) => s.switchProfile);
  if (accounts.length < 2 || !active) return null;
  if (open) return <AccountPicker label="Profile" className="mb-3" />;
  const next = accounts[(accounts.indexOf(active) + 1) % accounts.length];
  return (
    <button
      type="button"
      title={`Profile: ${active.name}. Switch to ${next?.name}.`}
      aria-label={`Profile ${active.name}. Switch profile`}
      onClick={() => next && switchProfile(next.key)}
      className="mb-3 rounded-full"
    >
      <AccountMark account={active} size={32} />
    </button>
  );
}
