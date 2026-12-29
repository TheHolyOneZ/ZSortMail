import { useNavigate } from '@tanstack/react-router';
import { useRuleDraft } from '@/lib/ruleDraft';
import { toast } from '@/lib/toasts';
import { RuleDialog } from './RuleDialog';

export function RuleDraftHost() {
  const start = useRuleDraft((s) => s.start);
  const close = useRuleDraft((s) => s.close);
  const navigate = useNavigate();
  if (!start) return null;
  return (
    <RuleDialog
      open
      start={start}
      onClose={close}
      onSaved={() =>
        toast('Rule saved. It runs on new mail.', {
          label: 'Open Rules',
          run: () => void navigate({ to: '/rules' }),
        })
      }
    />
  );
}
