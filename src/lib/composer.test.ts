import { describe, expect, it } from 'vitest';
import { leftOutText } from './composer';

describe('leftOutText', () => {
  it('names one file and says why', () => {
    expect(
      leftOutText([
        { filename: 'plan.pdf', reason: 'Link this account again to download its files.' },
      ]),
    ).toBe(
      'plan.pdf could not be added to the forward. Link this account again to download its files.',
    );
  });

  it('counts several files and ends the reason with a full stop', () => {
    expect(
      leftOutText([
        { filename: 'a.zip', reason: 'Gmail accepts up to 25 MB of files in one email' },
        { filename: 'b.zip', reason: 'Gmail accepts up to 25 MB of files in one email' },
      ]),
    ).toBe(
      '2 files could not be added to the forward: a.zip, b.zip. Gmail accepts up to 25 MB of files in one email.',
    );
  });
});
