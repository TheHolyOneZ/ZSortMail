import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import {
  columnName,
  csvDelimiter,
  MAX_ROWS,
  type OfficeKind,
  parseCsv,
  readDocx,
  readXlsx,
  type Sheet,
} from './office';

const TOO_BIG = 25 * 1024 * 1024;

type Loaded = { sheets: Sheet[] } | { lines: string[] };

async function load(src: string, name: string, kind: OfficeKind, size: number): Promise<Loaded> {
  if (size > TOO_BIG) throw new Error('This file is too large to preview. Save it to open it.');
  const response = await fetch(src);
  if (kind === 'csv') {
    const text = (await response.text()).replace(/^﻿/, '');
    return { sheets: [parseCsv(text, csvDelimiter(name, text))] };
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (kind === 'xlsx') return { sheets: await readXlsx(bytes) };
  return { lines: await readDocx(bytes) };
}

export default function OfficeView({
  src,
  name,
  kind,
  size,
}: {
  src: string;
  name: string;
  kind: OfficeKind;
  size: number;
}) {
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let live = true;
    load(src, name, kind, size).then(
      (d) => live && setData(d),
      (e) => live && setError(e instanceof Error ? e.message : 'This file could not be shown.'),
    );
    return () => {
      live = false;
    };
  }, [src, name, kind, size]);

  if (error) {
    return (
      <p className="max-w-[44ch] text-center text-ui text-text-2">
        {error} Save it to open it elsewhere.
      </p>
    );
  }
  if (!data)
    return (
      <p className="text-ui text-text-2">
        Opening {kind === 'docx' ? 'the document' : 'the sheet'}
      </p>
    );

  if ('lines' in data) {
    return (
      <div className="w-full">
        <pre
          dir="auto"
          className="max-h-[64vh] w-full overflow-auto rounded-sheet bg-paper p-4 font-read text-read whitespace-pre-wrap text-paper-text select-text"
        >
          {data.lines.length > 0 ? data.lines.join('\n') : 'This document has no text.'}
        </pre>
        <p className="mt-2 text-center text-meta text-text-2">
          Text only. Layout, pictures and comments are not shown.
        </p>
      </div>
    );
  }

  const sheet = data.sheets[Math.min(active, data.sheets.length - 1)] as Sheet;
  const width = sheet.rows.reduce((w, r) => Math.max(w, r.length), 0);
  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      <div className="max-h-[60vh] w-full overflow-auto rounded-sheet bg-paper shadow-sheet">
        <table className="min-w-full border-collapse text-ui text-paper-text">
          <thead className="sticky top-0 z-10">
            <tr>
              <th className="w-10 border-b border-e border-paper-rule bg-paper-blue/10 px-2 py-1" />
              {Array.from({ length: width }, (_, c) => (
                <th
                  // biome-ignore lint/suspicious/noArrayIndexKey: columns have no id, only a position.
                  key={c}
                  className="border-b border-e border-paper-rule bg-paper px-3 py-1 text-start text-meta font-medium text-paper-text-2"
                >
                  {columnName(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sheet.rows.map((row, r) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: rows have no id, only a position.
              <tr key={r}>
                <th className="border-b border-e border-paper-rule px-2 py-1 text-end text-meta font-normal text-paper-text-2 tabular">
                  {r + 1}
                </th>
                {Array.from({ length: width }, (_, c) => (
                  <td
                    // biome-ignore lint/suspicious/noArrayIndexKey: cells have no id, only a position.
                    key={c}
                    dir="auto"
                    className={cn(
                      'max-w-[320px] truncate border-b border-e border-paper-rule px-3 py-1 select-text',
                      r === 0 && 'font-medium',
                    )}
                    title={row[c] || undefined}
                  >
                    {row[c] ?? ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sheet.cut && (
        <p className="text-center text-meta text-text-2">
          Showing the first {MAX_ROWS.toLocaleString()} rows and 60 columns. Save the file to see
          all of it.
        </p>
      )}
      {data.sheets.length > 1 && (
        <div role="tablist" aria-label="Sheets" className="flex flex-wrap gap-1">
          {data.sheets.map((s, i) => (
            <button
              key={s.name}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={cn(
                'rounded-control px-3 py-1 text-ui font-medium transition-colors',
                i === active ? 'bg-text text-desk' : 'text-text-2 hover:bg-hover hover:text-text',
              )}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
