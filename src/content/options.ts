import type { Commitment, Peak } from '../planner/schedule';

/** How far along the project already is. The index is the number of milestones to skip. */
export const STAGES = ['just an idea', 'half built', 'a few users in'] as const;

export const DEADLINES = {
  1: 'next month',
  3: 'three months',
  6: 'six months',
  12: 'a year',
} as const;

export type DeadlineInMonths = keyof typeof DEADLINES;

export const PEAKS: Record<Peak, string> = {
  morning: 'mornings',
  afternoon: 'afternoons',
  night: 'the middle of the night',
};

export const COMMITMENTS: Record<Commitment, string> = {
  class: 'A class',
  gym: 'The gym',
  schoolRun: 'The school run',
  friend: 'Lunch with a friend',
  nap: 'A nap',
};
