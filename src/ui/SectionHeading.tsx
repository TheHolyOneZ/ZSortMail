import type { ReactNode } from 'react';

export function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="mt-14 border-t border-rule-strong pt-6 text-title font-semibold tracking-[-0.01em]">
      {children}
    </h2>
  );
}
