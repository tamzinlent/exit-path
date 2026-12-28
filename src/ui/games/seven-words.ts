import { judgePitch, type PitchVerdict } from '../../games/pitch';
import { h } from '../dom';
import type { Game } from '../games-card';

const NUMBERS = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
const inWords = (n: number): string => NUMBERS[n] ?? String(n);
const capitalise = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** Explain your idea to a stranger at a bus stop, in seven words or fewer. */
export const playSevenWords: Game = (stage, store) => {
  const input = h('input', {
    ariaLabel: 'Your pitch',
    maxLength: 90,
    placeholder: 'Tinder, but the dogs do the swiping',
  });
  const answer = h('p', { className: 'prompt', role: 'status' });
  const form = h(
    'form',
    { className: 'pitch' },
    input,
    h('button', { type: 'submit', className: 'pill' }, 'Say it'),
  );
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const verdict = judgePitch(input.value);
    answer.classList.toggle('on-the-bus', verdict.kind === 'good');
    answer.textContent = reaction(verdict);
  });

  const thing = store.state.thing || 'it';
  stage.replaceChildren(
    h('p', {}, `Tell somebody at a bus stop what ${thing} is, in seven words or fewer.`),
    form,
    answer,
  );
};

function reaction(verdict: PitchVerdict): string {
  switch (verdict.kind) {
    case 'empty':
      return '';
    case 'jargon':
      return `Their bus has come. Nobody at a bus stop knows what “${verdict.word}” means.`;
    case 'tooLong':
      return `${capitalise(inWords(verdict.words))} words. You need to lose ${inWords(verdict.excess)}.`;
    case 'tooShort':
      return 'They’re waiting for the rest of the sentence.';
    case 'good':
      return verdict.pitch;
  }
}
