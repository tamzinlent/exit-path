import type { Store } from '../state';
import { button, h } from './dom';
import { playDoTheDeal } from './games/do-the-deal';
import { playSayNo } from './games/say-no';
import { playSevenWords } from './games/seven-words';

/** Fills `stage` with a game. */
export type Game = (stage: HTMLElement, store: Store) => void;

const GAMES: readonly { title: string; blurb: string; play: Game }[] = [
  { title: 'Say no', blurb: 'Your inbox, thirty seconds', play: playSayNo },
  { title: 'Seven words', blurb: 'Pitch it to a stranger', play: playSevenWords },
  { title: 'Do the deal', blurb: 'What are they saying you’re worth?', play: playDoTheDeal },
];

/** The pink card: something to play when you've had enough of the plan. */
export function mountGamesCard(container: HTMLElement, store: Store): void {
  const showMenu = (): void => {
    const choices = GAMES.map(({ title, blurb, play }) =>
      h(
        'button',
        {
          type: 'button',
          onclick: () => {
            const stage = h('div', { className: 'game' });
            const back = button(
              'All games',
              () => {
                showMenu();
                container.querySelector<HTMLElement>('.menu button')?.focus();
              },
              'back',
            );
            container.replaceChildren(back, h('h3', {}, title), stage);
            play(stage, store);
          },
        },
        h('b', {}, title),
        h('span', {}, blurb),
      ),
    );
    container.replaceChildren(
      h('h3', {}, 'Founder games'),
      h('div', { className: 'menu' }, ...choices),
    );
  };
  showMenu();
}
