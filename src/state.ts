import type { DeadlineInMonths } from './content/options';
import { GOALS, MILESTONES_PER_GOAL, type GoalId, type Milestone } from './content/goals';
import { IDEAS } from './content/ideas';
import { fillTemplate } from './planner/milestones';
import type { Commitment, DayTasks, Peak } from './planner/schedule';

export interface State {
  thing: string;
  audience: string;
  goal: GoalId;
  /** Milestones already behind the founder when they arrive. */
  stage: number;
  deadlineInMonths: DeadlineInMonths;
  peak: Peak;
  commitments: ReadonlySet<Commitment>;
  milestonesDone: number;
  selectedMilestone: number;
  finishedBlocks: ReadonlySet<string>;
  dayHasGoneWrong: boolean;
}

export const initialState: State = {
  ...IDEAS[0],
  goal: 'customers',
  stage: 0,
  deadlineInMonths: 3,
  peak: 'morning',
  commitments: new Set<Commitment>(['gym']),
  milestonesDone: 0,
  selectedMilestone: 0,
  finishedBlocks: new Set<string>(),
  dayHasGoneWrong: false,
};

type Listener = (state: State) => void;

export class Store {
  #state: State;
  readonly #listeners: Listener[] = [];

  constructor(state: State) {
    this.#state = state;
  }

  get state(): State {
    return this.#state;
  }

  /** Runs `listener` now, and again after every change. */
  subscribe(listener: Listener): void {
    this.#listeners.push(listener);
    listener(this.#state);
  }

  update(changes: Partial<State>): void {
    this.#state = { ...this.#state, ...changes };
    for (const listener of this.#listeners) listener(this.#state);
  }
}

const freshDay = {
  finishedBlocks: new Set<string>(),
  dayHasGoneWrong: false,
} satisfies Partial<State>;

/** The changes that put the runner back where a founder at this stage would start. */
export function restartFrom(stage: number): Partial<State> {
  return { stage, milestonesDone: stage, selectedMilestone: stage, ...freshDay };
}

/** Finishing a milestone finishes the ones before it. Undoing one undoes the ones after it. */
export function toggleMilestone(state: State, index: number): Partial<State> {
  const milestonesDone = index < state.milestonesDone ? index : index + 1;
  return {
    milestonesDone,
    selectedMilestone: Math.min(MILESTONES_PER_GOAL - 1, milestonesDone),
    ...freshDay,
  };
}

/** A copy of `set` with `item` added, or removed if it was already there. */
export function toggled<T>(set: ReadonlySet<T>, item: T): Set<T> {
  const copy = new Set(set);
  if (!copy.delete(item)) copy.add(item);
  return copy;
}

export function hasFinished(state: State): boolean {
  return state.milestonesDone >= MILESTONES_PER_GOAL;
}

/** The milestones for the current goal, with the founder's own words filled in. */
export function milestonesFor(state: State): Milestone[] {
  return GOALS[state.goal].milestones.map((milestone) => ({
    title: fillTemplate(milestone.title, state),
    advice: fillTemplate(milestone.advice, state),
    deepWork: fillTemplate(milestone.deepWork, state),
    outreach: fillTemplate(milestone.outreach, state),
  }));
}

export function todaysTasks(state: State): DayTasks {
  const index = Math.min(MILESTONES_PER_GOAL - 1, state.milestonesDone);
  const milestone = milestonesFor(state)[index];
  if (!milestone) throw new RangeError(`No milestone ${index} for goal "${state.goal}"`);
  return milestone;
}
