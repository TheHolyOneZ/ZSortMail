import { deflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import {
  columnName,
  csvDelimiter,
  excelDate,
  officeKind,
  parseCsv,
  readDocx,
  readXlsx,
  unzip,
} from './office';

function crc32(data: Uint8Array): number {
  let c = ~0;
  for (const b of data) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

/** A small zip file, built the plain way, with each part deflated or stored. */
function zip(parts: Record<string, string>, store = false): Uint8Array {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const [name, text] of Object.entries(parts)) {
    const raw = enc.encode(text);
    const body = store ? raw : new Uint8Array(deflateRawSync(raw));
    const nameBytes = enc.encode(name);
    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(8, store ? 0 : 8, true);
    lv.setUint32(14, crc32(raw), true);
    lv.setUint32(18, body.length, true);
    lv.setUint32(22, raw.length, true);
    lv.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);
    const entry = new Uint8Array(46 + nameBytes.length);
    const ev = new DataView(entry.buffer);
    ev.setUint32(0, 0x02014b50, true);
    ev.setUint16(4, 20, true);
    ev.setUint16(6, 20, true);
    ev.setUint16(10, store ? 0 : 8, true);
    ev.setUint32(16, crc32(raw), true);
    ev.setUint32(20, body.length, true);
    ev.setUint32(24, raw.length, true);
    ev.setUint16(28, nameBytes.length, true);
    ev.setUint32(42, offset, true);
    entry.set(nameBytes, 46);
    chunks.push(local, body);
    central.push(entry);
    offset += local.length + body.length;
  }
  const size = central.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array(22);
  const dv = new DataView(end.buffer);
  dv.setUint32(0, 0x06054b50, true);
  dv.setUint16(8, central.length, true);
  dv.setUint16(10, central.length, true);
  dv.setUint32(12, size, true);
  dv.setUint32(16, offset, true);
  const all = [...chunks, ...central, end];
  const out = new Uint8Array(all.reduce((n, c) => n + c.length, 0));
  let at = 0;
  for (const c of all) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

const XLSX = {
  'xl/workbook.xml': `<workbook ${NS} ${R}><sheets><sheet name="Orders" sheetId="1" r:id="rId1"/><sheet name="Notes" sheetId="2" r:id="rId2"/></sheets></workbook>`,
  'xl/_rels/workbook.xml.rels':
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="worksheets/sheet2.xml"/></Relationships>',
  'xl/sharedStrings.xml': `<sst ${NS}><si><t>Item</t></si><si><r><t>Blue </t></r><r><t>pen</t></r></si><si><t>Total</t></si></sst>`,
  'xl/styles.xml': `<styleSheet ${NS}><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><cellXfs count="3"><xf numFmtId="0"/><xf numFmtId="14"/><xf numFmtId="9"/></cellXfs></styleSheet>`,
  'xl/worksheets/sheet1.xml': `<worksheet ${NS}><sheetData>
    <row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>2</v></c><c r="C1" t="s"><v>2</v></c></row>
    <row r="2"><c r="A2" t="s"><v>1</v></c><c r="B2"><v>0.30000000000000004</v></c><c r="D2" s="1"><v>45292</v></c></row>
    <row r="4"><c r="A4" t="inlineStr"><is><t>inline</t></is></c><c r="B4" s="2"><v>0.25</v></c><c r="C4" t="b"><v>1</v></c></row>
  </sheetData></worksheet>`,
  'xl/worksheets/sheet2.xml': `<worksheet ${NS}><sheetData><row r="1"><c r="A1" t="str"><v>hello</v></c></row></sheetData></worksheet>`,
};

describe('office previews', () => {
  it('knows which files it can open', () => {
    expect(officeKind('Budget.XLSX')).toBe('xlsx');
    expect(officeKind('a.csv')).toBe('csv');
    expect(officeKind('a.tsv')).toBe('csv');
    expect(officeKind('letter.docx')).toBe('docx');
    expect(officeKind('old.xls')).toBeNull();
    expect(officeKind('x.zip')).toBeNull();
  });

  it('unzips deflated and stored parts and skips the ones not asked for', async () => {
    for (const store of [false, true]) {
      const got = await unzip(
        zip({ 'a.txt': 'hello', 'b.txt': 'world' }, store),
        (n) => n === 'b.txt',
      );
      expect([...got.keys()]).toEqual(['b.txt']);
      expect(new TextDecoder().decode(got.get('b.txt'))).toBe('world');
    }
    await expect(
      unzip(new TextEncoder().encode('not a zip at all, just text'), () => true),
    ).rejects.toThrow('not a zip');
  });

  it('reads sheets, shared and rich strings, numbers, dates, percentages and gaps', async () => {
    const sheets = await readXlsx(zip(XLSX));
    expect(sheets.map((s) => s.name)).toEqual(['Orders', 'Notes']);
    const rows = sheets[0]?.rows ?? [];
    expect(rows[0]).toEqual(['Item', 'Total', 'Total']);
    expect(rows[1]).toEqual(['Blue pen', '0.3', '', '2024-01-01']);
    expect(rows[2]).toEqual([]);
    expect(rows[3]).toEqual(['inline', '25%', 'TRUE']);
    expect(sheets[1]?.rows[0]).toEqual(['hello']);
  });

  it('refuses a zip that is not a spreadsheet', async () => {
    await expect(readXlsx(zip({ 'x.txt': 'hi' }))).rejects.toThrow('not a spreadsheet');
  });

  it('turns serial numbers into dates and times', () => {
    expect(excelDate(45292)).toBe('2024-01-01');
    expect(excelDate(45292.5)).toBe('2024-01-01 12:00');
    expect(excelDate(0.75)).toBe('18:00');
    expect(columnName(0)).toBe('A');
    expect(columnName(25)).toBe('Z');
    expect(columnName(26)).toBe('AA');
    expect(columnName(701)).toBe('ZZ');
    expect(columnName(702)).toBe('AAA');
  });

  it('reads csv with quotes, doubled quotes, line breaks inside a field and any delimiter', () => {
    const sheet = parseCsv('name,note\r\n"Ann, B","said ""hi"""\r\nBob,"two\nlines"\r\n', ',');
    expect(sheet.rows).toEqual([
      ['name', 'note'],
      ['Ann, B', 'said "hi"'],
      ['Bob', 'two\nlines'],
    ]);
    expect(csvDelimiter('x.csv', 'a;b;c\n1;2;3')).toBe(';');
    expect(csvDelimiter('x.csv', 'a,b,c')).toBe(',');
    expect(csvDelimiter('x.tsv', 'a b c')).toBe('\t');
    expect(csvDelimiter('x.csv', 'single')).toBe(',');
  });

  it('cuts a very long csv instead of freezing', () => {
    const sheet = parseCsv(Array.from({ length: 5000 }, (_, i) => `${i},x`).join('\n'), ',');
    expect(sheet.rows).toHaveLength(2000);
    expect(sheet.cut).toBe(true);
  });

  it('reads the text of a Word document, tables and tabs included', async () => {
    const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
    const lines = await readDocx(
      zip({
        'word/document.xml': `<w:document ${W}><w:body>
          <w:p><w:r><w:t>Dear Maya,</w:t></w:r></w:p>
          <w:p><w:r><w:t>One</w:t></w:r><w:r><w:tab/><w:t>Two</w:t></w:r></w:p>
          <w:tbl><w:tr><w:tc><w:p><w:r><w:t>A</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>B</w:t></w:r></w:p></w:tc></w:tr></w:tbl>
          <w:p/>
        </w:body></w:document>`,
      }),
    );
    expect(lines).toEqual(['Dear Maya,', 'One\tTwo', 'A  |  B']);
  });
});
