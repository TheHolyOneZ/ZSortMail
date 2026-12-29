import type { AccountInfo } from './bindings';
import { profileKey } from './profiles';
import { useAppState } from './queries';
import { useUi } from './store';

export function accountLabel(account: AccountInfo): string {
  return account.provider === 'demo' ? (account.display_name ?? 'Demo mailbox') : account.email;
}

export function accountName(account: AccountInfo, names: Record<string, string>): string {
  return names[profileKey(account.email)]?.trim() || accountLabel(account);
}

const INKS = [6, 1, 4, 7, 0, 3, 8, 2, 5, 9] as const;

export function accountInk(position: number): number {
  return INKS[Math.max(0, position) % INKS.length] ?? 6;
}

export interface NamedAccount {
  id: number;
  key: string;
  email: string;
  name: string;
  ink: number;
}

export function useAccounts(): { accounts: NamedAccount[]; active: NamedAccount | undefined } {
  const list = useAppState().data?.accounts ?? [];
  const names = useUi((s) => s.accountNames);
  const current = useUi((s) => s.profiles.active);
  const accounts = list.map((a, i) => ({
    id: a.id,
    key: profileKey(a.email),
    email: a.email,
    name: accountName(a, names),
    ink: accountInk(i),
  }));
  return { accounts, active: accounts.find((a) => a.key === current) ?? accounts[0] };
}
