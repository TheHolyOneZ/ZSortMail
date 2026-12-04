import { Fragment, type ReactNode, useEffect, useState } from 'react';
import type { MessageView } from '@/lib/bindings';
import { zsmUrl } from '@/lib/tauri';

const SKIPPED = new Set(['script', 'style', 'img', 'head', 'title', 'noscript']);
const HEADINGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
const TIGHT = /(^|;)\s*margin(-bottom)?:\s*0(px|em)?\s*(;|$)/i;
const QUOTE_CLASS = /(^|\s)(gmail_quote|gmail_attr|yahoo_quoted)(\s|$)/;

function convert(node: Node, key: string, dropQuotes: boolean): ReactNode {
  if (node.nodeType === 3) {
    const text = node.textContent ?? '';
    return /^\s*$/.test(text) && text.includes('\n') ? null : text;
  }
  if (node.nodeType !== 1) return null;
  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  if (SKIPPED.has(tag)) return null;
  if (dropQuotes && QUOTE_CLASS.test(el.getAttribute('class') ?? '')) return null;
  const kids = () => Array.from(el.childNodes).map((c, i) => convert(c, `${key}.${i}`, dropQuotes));
  if (HEADINGS.has(tag)) {
    return (
      <p key={key}>
        <strong>{kids()}</strong>
      </p>
    );
  }
  switch (tag) {
    case 'br':
      return <br key={key} />;
    case 'b':
    case 'strong':
      return <strong key={key}>{kids()}</strong>;
    case 'i':
    case 'em':
      return <em key={key}>{kids()}</em>;
    case 'u':
      return <u key={key}>{kids()}</u>;
    case 'a': {
      const href = el.getAttribute('href') ?? '';
      if (!/^(https?:|mailto:)/i.test(href)) return <Fragment key={key}>{kids()}</Fragment>;
      return (
        <a key={key} href={href} target="_blank" rel="noreferrer noopener" title={href}>
          {kids()}
        </a>
      );
    }
    case 'ul':
      return <ul key={key}>{kids()}</ul>;
    case 'ol':
      return <ol key={key}>{kids()}</ol>;
    case 'li':
      return <li key={key}>{kids()}</li>;
    case 'blockquote':
      return dropQuotes ? null : (
        <blockquote key={key} className="quoted">
          {kids()}
        </blockquote>
      );
    case 'p':
      return (
        <p key={key} className={TIGHT.test(el.getAttribute('style') ?? '') ? 'tight' : undefined}>
          {kids()}
        </p>
      );
    case 'div':
      return <div key={key}>{kids()}</div>;
    case 'pre':
      return <pre key={key}>{kids()}</pre>;
    default:
      return <Fragment key={key}>{kids()}</Fragment>;
  }
}

export function richFromHtml(html: string, dropQuotes: boolean): ReactNode[] | null {
  const body = new DOMParser().parseFromString(html, 'text/html').body;
  const nodes = Array.from(body.childNodes).map((n, i) => convert(n, String(i), dropQuotes));
  const hasText = (body.textContent ?? '').trim() !== '';
  const hasBreaks = body.querySelector('br,li') !== null;
  return hasText || hasBreaks ? nodes : null;
}

export function RichLetter({ message, fallback }: { message: MessageView; fallback: ReactNode }) {
  const [nodes, setNodes] = useState<ReactNode[] | null>(null);
  const path = message.html_url;
  const dropQuotes = message.quoted !== null;
  useEffect(() => {
    if (!path) return;
    let live = true;
    fetch(zsmUrl(path))
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('no html'))))
      .then((html) => live && setNodes(richFromHtml(html, dropQuotes)))
      .catch(() => live && setNodes(null));
    return () => {
      live = false;
    };
  }, [path, dropQuotes]);
  if (!nodes) return fallback;
  return (
    <div className="letter rich" dir="auto">
      {nodes}
    </div>
  );
}
