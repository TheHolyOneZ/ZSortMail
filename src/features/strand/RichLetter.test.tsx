import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { richFromHtml } from './RichLetter';

const html = (source: string, dropQuotes = false) =>
  renderToStaticMarkup(<div>{richFromHtml(source, dropQuotes)}</div>);

describe('formatted letters', () => {
  it('keeps bold, italic, underline, links, lists and line breaks', () => {
    const out = html(
      '<p style="margin:0">One <strong>more</strong> <em>thing</em> <u>here</u> <a href="https://example.com/x">link</a></p><p style="margin:0"><br></p><ul><li><p style="margin:0">a</p></li></ul>',
    );
    expect(out).toContain('<strong>more</strong>');
    expect(out).toContain('<em>thing</em>');
    expect(out).toContain('<u>here</u>');
    expect(out).toContain('href="https://example.com/x"');
    expect(out).toContain('rel="noreferrer noopener"');
    expect(out).toContain('<p class="tight"><br/></p>');
    expect(out).toContain('<ul><li><p class="tight">a</p></li></ul>');
  });

  it('keeps the gap between paragraphs that had one, and none where the message had none', () => {
    const out = html(
      '<p>old style</p><p style="margin: 0">tight</p><p style="margin: 0 0 8px">gap</p>',
    );
    expect(out).toBe('<div><p>old style</p><p class="tight">tight</p><p>gap</p></div>');
  });

  it('turns Gmail style bold and divs into the same thing', () => {
    expect(html('<div dir="ltr">Hi<br><b>there</b></div>')).toBe(
      '<div><div>Hi<br/><strong>there</strong></div></div>',
    );
  });

  it('drops scripts, styles, images and links that are not web or mail links', () => {
    const out = html(
      '<p>x</p><script>alert(1)</script><style>p{}</style><img src="https://t.example/p.gif"><a href="javascript:alert(1)">bad</a>',
    );
    expect(out).toBe('<div><p>x</p>bad</div>');
  });

  it('leaves the quoted part out when it is shown on its own', () => {
    const source =
      '<p>Thanks</p><div class="gmail_quote"><div class="gmail_attr">On Monday wrote:</div><blockquote>old text</blockquote></div><blockquote>more</blockquote>';
    expect(html(source, true)).toBe('<div><p>Thanks</p></div>');
    expect(html(source, false)).toContain('old text');
  });

  it('returns nothing to show for a message with no text', () => {
    expect(richFromHtml('<p></p>', false)).toBeNull();
    expect(richFromHtml('', false)).toBeNull();
    expect(richFromHtml('<p><br></p>', false)).not.toBeNull();
  });
});
