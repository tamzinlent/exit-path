import { describe, expect, it } from 'vitest';
import { GOALS, MILESTONES_PER_GOAL } from '../src/content/goals';
import { fillTemplate, formatDate, milestoneDate } from '../src/planner/milestones';

describe('fillTemplate', () => {
  it('fills in the founder’s own words and capitalises the first letter', () => {
    const project = { thing: 'a dating app for dogs', audience: 'dog owners' };
    expect(fillTemplate('{thing} for {audience}', project)).toBe(
      'A dating app for dogs for dog owners',
    );
  });

  it('still reads as a sentence when the fields are empty', () => {
    const project = { thing: '', audience: '' };
    expect(fillTemplate('Pitch {thing} to twenty {audience}', project)).toBe(
      'Pitch it to twenty people',
    );
  });
});

describe('milestoneDate', () => {
  const today = new Date(2026, 0, 1);

  it('puts the last milestone on the deadline', () => {
    expect(formatDate(milestoneDate(MILESTONES_PER_GOAL - 1, 12, today))).toBe('1 Jan');
  });

  it('puts the milestones in order', () => {
    const dates = Array.from({ length: MILESTONES_PER_GOAL }, (_, i) =>
      milestoneDate(i, 1, today).getTime(),
    );
    expect(dates).toEqual([...dates].sort((a, b) => a - b));
    expect(new Set(dates).size).toBe(MILESTONES_PER_GOAL);
  });

  it('leaves the date it was given alone', () => {
    milestoneDate(0, 3, today);
    expect(today).toEqual(new Date(2026, 0, 1));
  });
});

describe('GOALS', () => {
  it.each(Object.entries(GOALS))('%s has a full set of milestones', (_, goal) => {
    expect(goal.milestones).toHaveLength(MILESTONES_PER_GOAL);
  });
});
