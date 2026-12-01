/**
 * Readers for the office files people send by mail, so the preview can show them
 * without leaving the app. Nothing here runs anything from the file: it is only
 * unzipped and its XML read as text.
 */

const MAX_PART = 64 * 1024 * 1024;

export const MAX_ROWS = 2000;
export const MAX_COLS = 60;

export type OfficeKind = 'xlsx' | 'csv' | 'docx';

export function officeKind(name: string): OfficeKind | null {
  const ext = name.toLowerCase().split('.').pop() ?? '';
  if (ext === 'xlsx' || ext === 'xlsm') return 'xlsx';
  if (ext === 'csv' || ext === 'tsv') return 'csv';
  if (ext === 'docx') return 'docx';
  return null;
}

export interface Sheet {
  name: string;
  rows: string[][];
  /** True when rows or columns were left out to keep the preview quick. */
  cut: boolean;
}

/* ---------------------------------------------------------------- zip */

async function inflate(data: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('This system cannot open compressed files here.');
  }
  const source = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(data);
      controller.close();
    },
  });
  const reader = source
    .pipeThrough(new DecompressionStream('deflate-raw') as unknown as ReadableWritablePair)
    .getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = (await reader.read()) as ReadableStreamReadResult<Uint8Array>;
    if (done) break;
    total += value.length;
    if (total > MAX_PART) {
      await reader.cancel();
      throw new Error('This file is too large to preview.');
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

/** The named parts of a zip file, unpacked. Parts that are not asked for are skipped. */
export async function unzip(
  data: Uint8Array,
  want: (name: string) => boolean,
): Promise<Map<string, Uint8Array>> {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  let end = -1;
  for (let i = data.length - 22; i >= Math.max(0, data.length - 22 - 0xffff); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error('This is not a zip-based file.');
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  const decoder = new TextDecoder();
  const out = new Map<string, Uint8Array>();
  for (let n = 0; n < count; n++) {
    if (at + 46 > data.length || view.getUint32(at, true) !== 0x02014b50) break;
    const method = view.getUint16(at + 10, true);
    const packed = view.getUint32(at + 20, true);
    const unpacked = view.getUint32(at + 24, true);
    const nameLength = view.getUint16(at + 28, true);
    const extraLength = view.getUint16(at + 30, true);
    const commentLength = view.getUint16(at + 32, true);
    const local = view.getUint32(at + 42, true);
    const name = decoder.decode(data.subarray(at + 46, at + 46 + nameLength));
    at += 46 + nameLength + extraLength + commentLength;
    if (!want(name)) continue;
    if (packed === 0xffffffff || unpacked === 0xffffffff || unpacked > MAX_PART) {
      throw new Error('This file is too large to preview.');
    }
    if (local + 30 > data.length || view.getUint32(local, true) !== 0x04034b50) continue;
    const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    const body = data.subarray(start, start + packed);
    if (method === 0) out.set(name, body);
    else if (method === 8) out.set(name, await inflate(body));
  }
  return out;
}

/* ---------------------------------------------------------------- xml */

function xml(bytes: Uint8Array | undefined): Document | null {
  if (!bytes) return null;
  const doc = new DOMParser().parseFromString(new TextDecoder().decode(bytes), 'application/xml');
  return doc.getElementsByTagName('parsererror').length > 0 ? null : doc;
}

function all(node: Document | Element, local: string): Element[] {
  return Array.from(node.getElementsByTagNameNS('*', local));
}

function children(node: Element, local: string): Element[] {
  return Array.from(node.children).filter((c) => c.localName === local);
}

/** The text of every <t> inside a node, skipping phonetic runs. */
function runs(node: Element): string {
  let out = '';
  for (const t of all(node, 't')) {
    if (t.parentElement?.localName === 'rPh') continue;
    out += t.textContent ?? '';
  }
  return out;
}

/* --------------------------------------------------------------- xlsx */

const BUILTIN_DATES = new Set([
  14, 15, 16, 17, 18, 19, 20, 21, 22, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 45, 46, 47, 50, 51,
  52, 53, 54, 55, 56, 57, 58,
]);

function isDateFormat(id: number, code: string | undefined): boolean {
  if (code === undefined) return BUILTIN_DATES.has(id);
  const bare = code
    .replace(/"[^"]*"/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\\./g, '');
  return /[dmyhs]/i.test(bare);
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function excelDate(serial: number): string {
  const ms = Math.round((serial - 25569) * 86_400_000);
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return String(serial);
  const day = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  const time = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  if (serial < 1) return time;
  return Number.isInteger(serial) ? day : `${day} ${time}`;
}

function tidyNumber(raw: string): string {
  const n = Number(raw);
  if (!Number.isFinite(n)) return raw;
  return String(Number(n.toPrecision(12)));
}

function columnIndex(ref: string): number {
  let n = 0;
  for (const ch of ref) {
    const code = ch.charCodeAt(0);
    if (code < 65 || code > 90) break;
    n = n * 26 + (code - 64);
  }
  return n - 1;
}

export function columnName(index: number): string {
  let n = index + 1;
  let out = '';
  while (n > 0) {
    out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

export async function readXlsx(data: Uint8Array): Promise<Sheet[]> {
  const parts = await unzip(
    data,
    (n) =>
      n === 'xl/workbook.xml' ||
      n === 'xl/_rels/workbook.xml.rels' ||
      n === 'xl/sharedStrings.xml' ||
      n === 'xl/styles.xml' ||
      /^xl\/worksheets\/[^/]+\.xml$/.test(n),
  );
  const book = xml(parts.get('xl/workbook.xml'));
  if (!book) throw new Error('This is not a spreadsheet.');

  const targets = new Map<string, string>();
  for (const rel of all(xml(parts.get('xl/_rels/workbook.xml.rels')) ?? book, 'Relationship')) {
    const id = rel.getAttribute('Id');
    const target = rel.getAttribute('Target');
    if (id && target) {
      targets.set(
        id,
        target.startsWith('/') ? target.slice(1) : `xl/${target.replace(/^\.\//, '')}`,
      );
    }
  }

  const shared: string[] = [];
  for (const si of all(xml(parts.get('xl/sharedStrings.xml')) ?? book, 'si')) shared.push(runs(si));

  const customFormats = new Map<number, string>();
  const styleFormat: number[] = [];
  const styles = xml(parts.get('xl/styles.xml'));
  if (styles) {
    for (const f of all(styles, 'numFmt')) {
      customFormats.set(Number(f.getAttribute('numFmtId')), f.getAttribute('formatCode') ?? '');
    }
    const xfs = all(styles, 'cellXfs')[0];
    if (xfs)
      for (const xf of children(xfs, 'xf'))
        styleFormat.push(Number(xf.getAttribute('numFmtId') ?? 0));
  }
  const formatOf = (style: number): { date: boolean; percent: boolean } => {
    const id = styleFormat[style] ?? 0;
    const code = customFormats.get(id);
    return {
      date: isDateFormat(id, code),
      percent: id === 9 || id === 10 || (code?.includes('%') ?? false),
    };
  };

  const sheets: Sheet[] = [];
  for (const s of all(book, 'sheet')) {
    const name = s.getAttribute('name') ?? `Sheet ${sheets.length + 1}`;
    const rid =
      s.getAttributeNS(
        'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
        'id',
      ) ??
      s.getAttribute('r:id') ??
      '';
    const part = targets.get(rid);
    const doc = part ? xml(parts.get(part)) : null;
    if (!doc) continue;
    const rows: string[][] = [];
    let cut = false;
    let rowNumber = 0;
    for (const row of all(doc, 'row')) {
      rowNumber = Number(row.getAttribute('r') ?? rowNumber + 1);
      if (rowNumber > MAX_ROWS) {
        cut = true;
        break;
      }
      const cells: string[] = [];
      let next = 0;
      for (const c of children(row, 'c')) {
        const ref = c.getAttribute('r');
        const col = ref ? columnIndex(ref) : next;
        next = col + 1;
        if (col >= MAX_COLS) {
          cut = true;
          continue;
        }
        const type = c.getAttribute('t');
        const raw = children(c, 'v')[0]?.textContent ?? '';
        let text: string;
        if (type === 's') text = shared[Number(raw)] ?? '';
        else if (type === 'inlineStr') text = runs(children(c, 'is')[0] ?? c);
        else if (type === 'b') text = raw === '1' ? 'TRUE' : 'FALSE';
        else if (type === 'str' || type === 'e') text = raw;
        else if (type === 'd') text = raw.replace('T', ' ').replace(/(:00)?Z$/, '');
        else if (raw === '') text = '';
        else {
          const f = formatOf(Number(c.getAttribute('s') ?? 0));
          const n = Number(raw);
          if (f.date && Number.isFinite(n)) text = excelDate(n);
          else if (f.percent && Number.isFinite(n)) text = `${tidyNumber(String(n * 100))}%`;
          else text = tidyNumber(raw);
        }
        while (cells.length < col) cells.push('');
        cells[col] = text;
      }
      while (rows.length < rowNumber - 1) rows.push([]);
      rows[rowNumber - 1] = cells;
    }
    sheets.push({ name, rows, cut });
  }
  if (sheets.length === 0) throw new Error('This spreadsheet has no sheets to show.');
  return sheets;
}

/* ---------------------------------------------------------------- csv */

export function parseCsv(text: string, delimiter: string): Sheet {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  let cut = false;
  const push = () => {
    row.push(field);
    field = '';
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i] as string;
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
    } else if (ch === '"' && field === '') quoted = true;
    else if (ch === delimiter) push();
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      push();
      rows.push(row.slice(0, MAX_COLS));
      if (row.length > MAX_COLS) cut = true;
      row = [];
      if (rows.length >= MAX_ROWS) {
        cut = i < text.length - 1;
        return { name: 'Data', rows, cut };
      }
    } else field += ch;
  }
  if (field !== '' || row.length > 0) {
    push();
    rows.push(row.slice(0, MAX_COLS));
    if (row.length > MAX_COLS) cut = true;
  }
  return { name: 'Data', rows, cut };
}

export function csvDelimiter(name: string, text: string): string {
  if (name.toLowerCase().endsWith('.tsv')) return '\t';
  const first = text.split(/\r?\n/, 1)[0] ?? '';
  const counts: [string, number][] = [',', ';', '\t'].map((d) => [d, first.split(d).length - 1]);
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0] && counts[0][1] > 0 ? counts[0][0] : ',';
}

/* ---------------------------------------------------------------- docx */

function paragraph(p: Element): string {
  let out = '';
  const walk = (node: Element) => {
    for (const c of Array.from(node.children)) {
      if (c.localName === 't') out += c.textContent ?? '';
      else if (c.localName === 'tab') out += '\t';
      else if (c.localName === 'br' || c.localName === 'cr') out += '\n';
      else if (c.localName !== 'instrText' && c.localName !== 'delText') walk(c);
    }
  };
  walk(p);
  return out;
}

export async function readDocx(data: Uint8Array): Promise<string[]> {
  const parts = await unzip(data, (n) => n === 'word/document.xml');
  const doc = xml(parts.get('word/document.xml'));
  const body = doc ? all(doc, 'body')[0] : undefined;
  if (!body) throw new Error('This is not a Word document.');
  const lines: string[] = [];
  const visit = (node: Element) => {
    for (const c of Array.from(node.children)) {
      if (lines.length >= 5000) return;
      if (c.localName === 'p') lines.push(paragraph(c));
      else if (c.localName === 'tbl') {
        for (const tr of all(c, 'tr')) {
          lines.push(
            children(tr, 'tc')
              .map((tc) =>
                children(tc, 'p')
                  .map(paragraph)
                  .filter((t) => t.trim())
                  .join(' '),
              )
              .join('  |  '),
          );
        }
      } else if (c.localName === 'sdt' || c.localName === 'sdtContent') visit(c);
    }
  };
  visit(body);
  while (lines.length > 0 && lines[lines.length - 1]?.trim() === '') lines.pop();
  return lines;
}
