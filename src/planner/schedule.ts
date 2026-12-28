/**
 * Plans a founder's day.
 *
 * A day is made from two lists. Fixed blocks (lunch, the school run) happen at a set time.
 * Flexible blocks are done in order, in whatever time is left around them.
 */

export type Peak = 'morning' | 'afternoon' | 'night';
export type Commitment = 'class' | 'gym' | 'schoolRun' | 'friend' | 'nap';

export interface Block {
  id: string;
  title: string;
  note: string;
  minutes: number;
  /** Work blocks move the runner along the road when they're ticked off. */
  isWork: boolean;
}

/** `startsAt` is in minutes after midnight. */
export interface ScheduledBlock extends Block {
  startsAt: number;
}

export interface DayTasks {
  deepWork: string;
  outreach: string;
}

export interface DayOptions {
  tasks: DayTasks;
  peak: Peak;
  commitments: ReadonlySet<Commitment>;
}

const at = (hours: number, minutes = 0): number => hours * 60 + minutes;

const DAY_STARTS_AT: Record<Peak, number> = {
  morning: at(8, 30),
  afternoon: at(10),
  night: at(11),
};

const BREAK_AFTER_WORK = 10;
const BREAK_AFTER_REST = 5;
const ROUND_TO_MINUTES = 5;
/** A flexible block may push a fixed one back by this much, but no more. */
const ALLOWED_OVERRUN = 15;

const LAST_BLOCK_ID = 'tomorrow';

const ADMIN: Block = {
  id: 'admin',
  title: 'Emails, invoices, everything boring',
  note: 'All of it in one go, with music on.',
  minutes: 30,
  isWork: true,
};

const TOMORROW: Block = {
  id: LAST_BLOCK_ID,
  title: 'Write down tomorrow’s one thing',
  note: 'So you’re not lying there thinking about it.',
  minutes: 10,
  isWork: false,
};

const FLEXIBLE_COMMITMENTS: Partial<Record<Commitment, Block>> = {
  class: {
    id: 'class',
    title: 'Class',
    note: 'Sit near the front.',
    minutes: 60,
    isWork: false,
  },
  gym: {
    id: 'gym',
    title: 'The gym',
    note: 'It’s in the plan, so it isn’t skiving.',
    minutes: 60,
    isWork: false,
  },
  nap: {
    id: 'nap',
    title: 'A nap',
    note: 'Twenty-five minutes, with an alarm.',
    minutes: 25,
    isWork: false,
  },
};

const LUNCH: ScheduledBlock = {
  id: 'lunch',
  title: 'Lunch',
  note: 'Away from your desk.',
  minutes: 45,
  isWork: false,
  startsAt: at(13),
};

const LUNCH_WITH_FRIEND: ScheduledBlock = {
  id: 'friend',
  title: 'Lunch with a friend',
  note: 'Who isn’t a founder, if you’ve still got one.',
  minutes: 75,
  isWork: false,
  startsAt: at(13),
};

const SCHOOL_RUN: ScheduledBlock = {
  id: 'schoolRun',
  title: 'The school run',
  note: 'No calls.',
  minutes: 45,
  isWork: false,
  startsAt: at(15, 10),
};

const DINNER: ScheduledBlock = {
  id: 'dinner',
  title: 'Dinner',
  note: 'Something with a vegetable in it.',
  minutes: 60,
  isWork: false,
  startsAt: at(18, 30),
};

const NIGHT_OWL_DEEP_WORK_AT = at(20);

export function planDay({ tasks, peak, commitments }: DayOptions): ScheduledBlock[] {
  const deepWork: Block = {
    id: 'deepWork',
    title: tasks.deepWork,
    note: 'An hour and a half with your notifications off.',
    minutes: 90,
    isWork: true,
  };
  const outreach: Block = {
    id: 'outreach',
    title: tasks.outreach,
    note: 'The bit you’ll want to put off.',
    minutes: 60,
    isWork: true,
  };
  const extras = (['class', 'gym', 'nap'] as const).flatMap((id) => {
    const block = FLEXIBLE_COMMITMENTS[id];
    return block && commitments.has(id) ? [block] : [];
  });

  const fixed: ScheduledBlock[] = [commitments.has('friend') ? LUNCH_WITH_FRIEND : LUNCH];
  if (commitments.has('schoolRun')) fixed.push(SCHOOL_RUN);
  if (peak === 'night') fixed.push(DINNER, { ...deepWork, startsAt: NIGHT_OWL_DEEP_WORK_AT });

  // The hardest job goes wherever the founder is at their best.
  const flexible: Record<Peak, Block[]> = {
    morning: [deepWork, outreach, ...extras, ADMIN, TOMORROW],
    afternoon: [ADMIN, outreach, deepWork, ...extras, TOMORROW],
    night: [ADMIN, outreach, ...extras, TOMORROW],
  };

  return fitAround(fixed, flexible[peak], DAY_STARTS_AT[peak]);
}

/** Puts the flexible blocks, in order, into the gaps between the fixed ones. */
function fitAround(
  fixedBlocks: readonly ScheduledBlock[],
  flexibleBlocks: readonly Block[],
  dayStartsAt: number,
): ScheduledBlock[] {
  const fixed = [...fixedBlocks];
  const flexible = [...flexibleBlocks];
  const schedule: ScheduledBlock[] = [];
  let clock = dayStartsAt;

  for (;;) {
    const nextFixed = fixed[0];
    const nextFlexible = flexible[0];

    if (nextFixed && (!nextFlexible || !fitsBefore(nextFixed, nextFlexible, clock))) {
      fixed.shift();
      const startsAt = Math.max(clock, nextFixed.startsAt);
      schedule.push({ ...nextFixed, startsAt });
      clock = startsAt + nextFixed.minutes;
    } else if (nextFlexible) {
      flexible.shift();
      schedule.push({ ...nextFlexible, startsAt: clock });
      const rest = nextFlexible.isWork ? BREAK_AFTER_WORK : BREAK_AFTER_REST;
      clock = roundUp(clock + nextFlexible.minutes + rest, ROUND_TO_MINUTES);
    } else {
      return schedule;
    }
  }
}

function fitsBefore(fixed: ScheduledBlock, flexible: Block, clock: number): boolean {
  // Planning tomorrow is always the last thing in the day.
  if (flexible.id === LAST_BLOCK_ID) return false;
  return clock + flexible.minutes <= fixed.startsAt + ALLOWED_OVERRUN;
}

const EARLIEST_RESCUE = at(8);
const LATEST_RESCUE = at(22);

/** What to do when the day has gone wrong: one small job, a walk, and then stop. */
export function planRescue(tasks: DayTasks, now: number): ScheduledBlock[] {
  const start = roundUp(now + 5, 15);
  const firstJobAt = Math.min(LATEST_RESCUE, Math.max(EARLIEST_RESCUE, start));
  const oneSmallJob: Block = {
    id: 'oneSmallJob',
    title: tasks.outreach,
    note: 'Twenty-five minutes and then you’re allowed to stop.',
    minutes: 25,
    isWork: true,
  };
  const walk: Block = {
    id: 'walk',
    title: 'Go outside',
    note: 'Leave your phone on the side.',
    minutes: 30,
    isWork: false,
  };
  const bed: Block = {
    id: 'bed',
    title: 'Something nice, then bed',
    note: 'Everything else has moved to tomorrow.',
    minutes: 0,
    isWork: false,
  };

  const walkAt = firstJobAt + oneSmallJob.minutes;
  return [
    { ...oneSmallJob, startsAt: firstJobAt },
    { ...walk, startsAt: walkAt },
    { ...bed, startsAt: walkAt + walk.minutes },
  ];
}

/** The share of today's work that's been ticked off, from 0 to 1. */
export function shareOfWorkDone(
  schedule: readonly Block[],
  finishedIds: ReadonlySet<string>,
): number {
  const work = schedule.filter((block) => block.isWork);
  if (work.length === 0) return 0;
  return work.filter((block) => finishedIds.has(block.id)).length / work.length;
}

export function formatTime(minutesAfterMidnight: number): string {
  const hours = Math.floor(minutesAfterMidnight / 60);
  const minutes = String(minutesAfterMidnight % 60).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function minutesAfterMidnight(date: Date): number {
  return at(date.getHours(), date.getMinutes());
}

function roundUp(value: number, step: number): number {
  return Math.ceil(value / step) * step;
}
