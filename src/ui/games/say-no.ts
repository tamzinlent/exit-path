import { INBOX, inboxVerdict, REPLIES, shuffle } from '../../games/inbox';
import { button, h } from '../dom';
import type { Game } from '../games-card';

const SECONDS = 30;

/** Ten emails, thirty seconds. Now, later or no? */
export const playSayNo: Game = (stage, store) => {
  const emails = shuffle(INBOX);
  let answered = 0;
  let score = 0;
  let secondsLeft = SECONDS;

  const clock = h('p', { className: 'aside' }, `${secondsLeft} seconds`);
  const subject = h('p', { className: 'prompt' });
  const replies = h('div', { className: 'answers' });
  stage.replaceChildren(clock, subject, replies);

  const finish = (): void => {
    clearInterval(timer);
    const unread = emails.length - answered;
    subject.textContent =
      unread > 0
        ? `Time’s up, and there are ${unread} still unread.`
        : inboxVerdict(score, emails.length);
    clock.remove();
    replies.replaceChildren(
      button('Again', () => {
        playSayNo(stage, store);
      }),
    );
  };

  const showEmail = (): void => {
    const email = emails[answered];
    if (!email) {
      finish();
      return;
    }
    subject.textContent = email.subject;
  };

  replies.append(
    ...REPLIES.map((reply) =>
      button(reply, () => {
        if (emails[answered]?.bestReply === reply) score++;
        answered++;
        showEmail();
      }),
    ),
  );

  const timer = setInterval(() => {
    // The player has gone back to the menu.
    if (!clock.isConnected) {
      clearInterval(timer);
      return;
    }
    secondsLeft--;
    clock.textContent = `${secondsLeft} seconds`;
    if (secondsLeft <= 0) finish();
  }, 1000);

  showEmail();
};
