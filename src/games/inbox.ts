export const REPLIES = ['Now', 'Later', 'No'] as const;
export type Reply = (typeof REPLIES)[number];

export interface Email {
  subject: string;
  bestReply: Reply;
}

export const INBOX: readonly Email[] = [
  {
    subject: 'A podcast with eleven listeners would love two hours of your time',
    bestReply: 'No',
  },
  { subject: 'A customer can’t log in', bestReply: 'Now' },
  { subject: 'Someone you met once wants to pick your brain', bestReply: 'Later' },
  { subject: 'Your accountant says the deadline’s tonight', bestReply: 'Now' },
  { subject: 'An agency has some thoughts about your logo', bestReply: 'No' },
  { subject: 'An investor would like an update by Friday', bestReply: 'Later' },
  { subject: 'Your best friend’s having an awful day and wants to ring', bestReply: 'Now' },
  { subject: 'You’re invited to join a panel about panels', bestReply: 'No' },
  { subject: 'Your co-founder wants to change the name again', bestReply: 'Later' },
  { subject: 'A stranger would like to sell you ten thousand followers', bestReply: 'No' },
];

export function inboxVerdict(score: number, total: number): string {
  const result = `${score} out of ${total}.`;
  if (score >= total * 0.9) return `${result} You could run anything.`;
  if (score >= total * 0.6) return `${result} Not bad, but you’re doing the podcast.`;
  return `${result} You’ve joined the panel about panels.`;
}

/** Fisher–Yates shuffle, on a copy. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j] as T, shuffled[i] as T];
  }
  return shuffled;
}
