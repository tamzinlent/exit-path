import { formatDate, milestoneDate } from '../planner/milestones';
import { hasFinished, milestonesFor, restartFrom, toggleMilestone, type Store } from '../state';
import { button, h, replaceKeepingFocus } from './dom';

/** The red card: what the chosen milestone means, and a button to finish it. */
export function mountMilestoneCard(container: HTMLElement, store: Store): void {
  store.subscribe((state) => {
    const index = state.selectedMilestone;
    const milestone = milestonesFor(state)[index];
    if (!milestone) return;

    const finished = hasFinished(state);
    const date = formatDate(milestoneDate(index, state.deadlineInMonths, new Date()));
    const isDone = index < state.milestonesDone;
    const action = finished
      ? button('Start again', () => {
          store.update(restartFrom(0));
        })
      : button(isDone ? 'Not done after all' : 'Done it', () => {
          store.update(toggleMilestone(store.state, index));
        });
    action.dataset.key = 'action';

    replaceKeepingFocus(
      container,
      h('small', {}, finished ? 'You’re out' : `Number ${index + 1}, by ${date}`),
      h('h3', {}, milestone.title),
      h('p', {}, milestone.advice),
      action,
    );
  });
}
