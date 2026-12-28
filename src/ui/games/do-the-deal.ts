import {
  formatMoney,
  postMoneyValuation,
  preMoneyValuation,
  randomOffer,
  valuationChoices,
} from '../../games/valuation';
import { button, h } from '../dom';
import type { Game } from '../games-card';

const QUESTIONS = 5;

/** Five offers. What is each investor saying the company is worth? */
export const playDoTheDeal: Game = (stage, store) => {
  let asked = 0;
  let score = 0;
  const question = h('p', { className: 'prompt' });
  const answers = h('div', { className: 'answers' });
  const explanation = h('p', { className: 'aside', role: 'status' });
  stage.replaceChildren(question, answers, explanation);

  const ask = (): void => {
    asked++;
    const offer = randomOffer();
    const answer = postMoneyValuation(offer);
    const investment = formatMoney(offer.investment);
    question.textContent = `They’ll give you ${investment} for ${offer.equityPercent}% of the company. What are they saying it’s worth, with their money in it?`;
    explanation.textContent = '';

    const choose = (choice: number): void => {
      const isRight = choice === answer;
      if (isRight) score++;
      explanation.textContent =
        `${isRight ? 'Yes.' : `No, it’s ${formatMoney(answer)}.`} ` +
        `${investment} divided by ${offer.equityPercent}% is ${formatMoney(answer)}, ` +
        `so before they turned up it was worth ${formatMoney(preMoneyValuation(offer))}.`;
      const isLast = asked === QUESTIONS;
      const next = button(isLast ? 'How did I do?' : 'Next one', isLast ? finish : ask);
      answers.replaceChildren(next);
      next.focus({ preventScroll: true });
    };

    answers.replaceChildren(
      ...valuationChoices(offer).map((choice) =>
        button(formatMoney(choice), () => {
          choose(choice);
        }),
      ),
    );
  };

  const finish = (): void => {
    question.textContent =
      score === QUESTIONS
        ? 'Five out of five. Nobody’s going to pull a fast one on you.'
        : `${score} out of five. Take somebody good at maths with you.`;
    explanation.textContent = '';
    answers.replaceChildren(
      button('Again', () => {
        playDoTheDeal(stage, store);
      }),
    );
  };

  ask();
};
