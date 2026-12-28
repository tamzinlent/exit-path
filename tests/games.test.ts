import { describe, expect, it } from 'vitest';
import { inboxVerdict, shuffle } from '../src/games/inbox';
import { judgePitch } from '../src/games/pitch';
import {
  formatMoney,
  postMoneyValuation,
  preMoneyValuation,
  randomOffer,
  valuationChoices,
} from '../src/games/valuation';

describe('judgePitch', () => {
  it('likes something short and clear', () => {
    expect(judgePitch('  Tinder, but the dogs do the swiping ')).toEqual({
      kind: 'good',
      pitch: 'Tinder, but the dogs do the swiping',
    });
  });

  it('catches jargon, whatever the capitals or punctuation', () => {
    expect(judgePitch('A Seamless, dog app')).toEqual({ kind: 'jargon', word: 'seamless' });
  });

  it('counts the words over the limit', () => {
    expect(judgePitch('one two three four five six seven eight nine')).toEqual({
      kind: 'tooLong',
      words: 9,
      excess: 2,
    });
  });

  it('waits for the rest of the sentence', () => {
    expect(judgePitch('Dog Tinder')).toEqual({ kind: 'tooShort' });
    expect(judgePitch('   ')).toEqual({ kind: 'empty' });
  });
});

describe('valuations', () => {
  const offer = { investment: 200, equityPercent: 10 };

  it('works out what the company is worth before and after the money', () => {
    expect(postMoneyValuation(offer)).toBe(2000);
    expect(preMoneyValuation(offer)).toBe(1800);
  });

  it('always offers three different answers, one of them right', () => {
    for (let i = 0; i < 200; i++) {
      const random = randomOffer();
      const choices = valuationChoices(random);
      expect(new Set(choices).size).toBe(3);
      expect(choices).toContain(postMoneyValuation(random));
    }
  });

  it('writes money the way people say it', () => {
    expect(formatMoney(250)).toBe('£250k');
    expect(formatMoney(2500)).toBe('£2.5m');
  });
});

describe('inbox', () => {
  it('shuffles a copy without losing anything', () => {
    const emails = [1, 2, 3, 4, 5];
    const shuffled = shuffle(emails);
    expect(emails).toEqual([1, 2, 3, 4, 5]);
    expect([...shuffled].sort()).toEqual(emails);
  });

  it('has a verdict for good, middling and bad scores', () => {
    expect(inboxVerdict(10, 10)).toContain('run anything');
    expect(inboxVerdict(7, 10)).toContain('podcast');
    expect(inboxVerdict(2, 10)).toContain('panel');
  });
});
