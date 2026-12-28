export const WORD_LIMIT = 7;
const FEWEST_WORDS = 3;

const JARGON = new Set([
  'ai-driven',
  'ai-powered',
  'b2b2c',
  'cutting-edge',
  'disrupt',
  'disrupting',
  'disruptive',
  'ecosystem',
  'empower',
  'empowering',
  'end-to-end',
  'frictionless',
  'game-changing',
  'holistic',
  'innovative',
  'leverage',
  'next-gen',
  'paradigm',
  'platform',
  'revolutionary',
  'revolutionise',
  'revolutionize',
  'scalable',
  'seamless',
  'solution',
  'stakeholders',
  'synergies',
  'synergy',
  'unlock',
  'web3',
  'world-class',
]);

export type PitchVerdict =
  | { kind: 'empty' }
  | { kind: 'jargon'; word: string }
  | { kind: 'tooLong'; words: number; excess: number }
  | { kind: 'tooShort' }
  | { kind: 'good'; pitch: string };

/** Would somebody at a bus stop understand this before their bus came? */
export function judgePitch(input: string): PitchVerdict {
  const pitch = input.trim();
  const words = pitch.split(/\s+/).filter(Boolean);
  if (words.length === 0) return { kind: 'empty' };

  const jargon = words.map(stripPunctuation).find((word) => JARGON.has(word));
  if (jargon) return { kind: 'jargon', word: jargon };

  if (words.length > WORD_LIMIT) {
    return { kind: 'tooLong', words: words.length, excess: words.length - WORD_LIMIT };
  }
  if (words.length < FEWEST_WORDS) return { kind: 'tooShort' };
  return { kind: 'good', pitch };
}

function stripPunctuation(word: string): string {
  return word.toLowerCase().replace(/[^a-z0-9-]/g, '');
}
