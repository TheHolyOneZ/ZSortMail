import { create } from 'zustand';
import { api } from '@/lib/api';
import { toastError } from '@/lib/toasts';

export interface RuleStart {
  name: string;
  query: string;
}

export const useRuleDraft = create<{
  start: RuleStart | null;
  open: (start: RuleStart) => void;
  close: () => void;
}>()((set) => ({
  start: null,
  open: (start) => set({ start }),
  close: () => set({ start: null }),
}));

export function senderQuery(emails: string[]): string {
  return [...new Set(emails.map((e) => e.trim().toLowerCase()).filter(Boolean))]
    .map((e) => `from:${e}`)
    .join(' OR ');
}

export function ruleForAddresses(name: string, emails: string[]): void {
  const query = senderQuery(emails);
  if (!query) {
    toastError(new Error(`${name} has no email address yet.`));
    return;
  }
  useRuleDraft.getState().open({ name: `Mail from ${name}`, query });
}

export async function ruleForPerson(personId: number, name: string): Promise<void> {
  try {
    const person = await api.getPerson(personId);
    ruleForAddresses(name, person?.addresses ?? []);
  } catch (error) {
    toastError(error);
  }
}
