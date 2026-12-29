import { linkify } from './Letter';

export function PlainLetter({ text }: { text: string }) {
  return (
    <div className="plain-letter" dir="auto">
      {linkify(text)}
    </div>
  );
}
