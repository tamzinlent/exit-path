import { describe, expect, it } from 'vitest';
import {
  formatTime,
  planDay,
  planRescue,
  shareOfWorkDone,
  type Commitment,
  type Peak,
  type ScheduledBlock,
} from '../src/planner/schedule';

const tasks = { deepWork: 'Write the plan', outreach: 'Ring two people' };
const PEAKS: Peak[] = ['morning', 'afternoon', 'night'];
const COMMITMENTS: Commitment[] = ['class', 'gym', 'schoolRun', 'friend', 'nap'];

/** Every combination of commitments, from none of them to all of them. */
const everyCombination = Array.from(
  { length: 2 ** COMMITMENTS.length },
  (_, bits) => new Set(COMMITMENTS.filter((_, i) => bits & (1 << i))),
);

const everyDay = PEAKS.flatMap((peak) =>
  everyCombination.map((commitments) => ({ peak, commitments })),
);

const find = (schedule: ScheduledBlock[], id: string) => schedule.find((block) => block.id === id);

describe('planDay', () => {
  it.each(everyDay)('never double-books: $peak, $commitments', ({ peak, commitments }) => {
    const schedule = planDay({ tasks, peak, commitments });
    schedule.forEach((block, i) => {
      const next = schedule[i + 1];
      if (next) expect(next.startsAt).toBeGreaterThanOrEqual(block.startsAt + block.minutes);
    });
  });

  it.each(everyDay)('fits everything in: $peak, $commitments', ({ peak, commitments }) => {
    const ids = planDay({ tasks, peak, commitments }).map((block) => block.id);
    expect(ids).toEqual(expect.arrayContaining(['deepWork', 'outreach', 'admin']));
    expect(ids).toEqual(expect.arrayContaining([...commitments]));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(everyDay)('ends before midnight: $peak, $commitments', ({ peak, commitments }) => {
    const last = planDay({ tasks, peak, commitments }).at(-1);
    expect(last?.id).toBe('tomorrow');
    expect(last?.startsAt).toBeLessThan(24 * 60);
  });

  it('puts the hardest job where the founder is at their best', () => {
    const deepWorkAt = (peak: Peak) =>
      find(planDay({ tasks, peak, commitments: new Set() }), 'deepWork')?.startsAt ?? 0;
    expect(deepWorkAt('morning')).toBeLessThan(12 * 60);
    expect(deepWorkAt('afternoon')).toBeGreaterThanOrEqual(12 * 60);
    expect(deepWorkAt('night')).toBeGreaterThanOrEqual(20 * 60);
  });

  it('swaps lunch for lunch with a friend', () => {
    const schedule = planDay({ tasks, peak: 'morning', commitments: new Set(['friend'] as const) });
    expect(find(schedule, 'friend')).toBeDefined();
    expect(find(schedule, 'lunch')).toBeUndefined();
  });
});

describe('planRescue', () => {
  it('starts at the next quarter of an hour', () => {
    const [first] = planRescue(tasks, 14 * 60 + 2);
    expect(formatTime(first?.startsAt ?? 0)).toBe('14:15');
  });

  it('never starts before eight or after ten at night', () => {
    expect(planRescue(tasks, 3 * 60)[0]?.startsAt).toBe(8 * 60);
    expect(planRescue(tasks, 23 * 60)[0]?.startsAt).toBe(22 * 60);
  });
});

describe('shareOfWorkDone', () => {
  const schedule = planDay({ tasks, peak: 'morning', commitments: new Set() });

  it('counts work and ignores rest', () => {
    expect(shareOfWorkDone(schedule, new Set())).toBe(0);
    expect(shareOfWorkDone(schedule, new Set(['lunch']))).toBe(0);
    expect(shareOfWorkDone(schedule, new Set(['deepWork', 'outreach', 'admin']))).toBe(1);
  });

  it('copes with a day that has no work in it', () => {
    expect(shareOfWorkDone([], new Set())).toBe(0);
  });
});
