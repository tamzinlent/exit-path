import { describe, expect, it, vi } from 'vitest';
import {
  hasFinished,
  initialState,
  restartFrom,
  Store,
  todaysTasks,
  toggled,
  toggleMilestone,
} from '../src/state';

describe('Store', () => {
  it('tells its listeners straight away, and after every change', () => {
    const store = new Store(initialState);
    const listener = vi.fn();
    store.subscribe(listener);
    store.update({ thing: 'a cake subscription' });
    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenLastCalledWith(
      expect.objectContaining({ thing: 'a cake subscription' }),
    );
  });
});

describe('toggleMilestone', () => {
  it('finishes everything before the one you finished', () => {
    expect(toggleMilestone(initialState, 2)).toMatchObject({
      milestonesDone: 3,
      selectedMilestone: 3,
    });
  });

  it('undoes everything after the one you undid', () => {
    const state = { ...initialState, milestonesDone: 4 };
    expect(toggleMilestone(state, 1).milestonesDone).toBe(1);
  });

  it('starts a fresh day', () => {
    const state = { ...initialState, finishedBlocks: new Set(['gym']), dayHasGoneWrong: true };
    const next = toggleMilestone(state, 0);
    expect(next.finishedBlocks?.size).toBe(0);
    expect(next.dayHasGoneWrong).toBe(false);
  });

  it('gets to the end', () => {
    const state = { ...initialState, ...toggleMilestone(initialState, 4) };
    expect(hasFinished(state)).toBe(true);
    expect(todaysTasks(state).deepWork).not.toBe('');
  });
});

describe('helpers', () => {
  it('restarts from however far along the project is', () => {
    expect(restartFrom(2)).toMatchObject({ stage: 2, milestonesDone: 2, selectedMilestone: 2 });
  });

  it('toggles without changing the original set', () => {
    const original = new Set(['gym']);
    expect(toggled(original, 'gym').size).toBe(0);
    expect(toggled(original, 'nap').size).toBe(2);
    expect(original.size).toBe(1);
  });
});
