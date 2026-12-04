import { describe, expect, it } from 'vitest';
import { keepBlankLines } from './Editor';

describe('composer html', () => {
  it('keeps a blank line as a line, so the person who gets it sees it too', () => {
    expect(
      keepBlankLines('<p style="margin:0">a</p><p style="margin:0"></p><p style="margin:0">b</p>'),
    ).toBe('<p style="margin:0">a</p><p style="margin:0"><br></p><p style="margin:0">b</p>');
    expect(keepBlankLines('<p></p>')).toBe('<p><br></p>');
    expect(keepBlankLines('<p>text</p><ul><li><p></p></li></ul>')).toBe(
      '<p>text</p><ul><li><p><br></p></li></ul>',
    );
  });

  it('leaves paragraphs that have text alone', () => {
    expect(keepBlankLines('<p style="margin:0">hi</p>')).toBe('<p style="margin:0">hi</p>');
  });
});
