import { COMMITMENTS } from '../content/options';
import {
  formatTime,
  minutesAfterMidnight,
  planDay,
  planRescue,
  type Commitment,
  type ScheduledBlock,
} from '../planner/schedule';
import { todaysTasks, toggled, type State, type Store } from '../state';
import { button, h, replaceKeepingFocus } from './dom';

export function scheduleFor(state: State, now = new Date()): ScheduledBlock[] {
  const tasks = todaysTasks(state);
  if (state.dayHasGoneWrong) return planRescue(tasks, minutesAfterMidnight(now));
  return planDay({ tasks, peak: state.peak, commitments: state.commitments });
}

/** The white card: today's timetable, and what else has to fit into it. */
export function mountTodayCard(container: HTMLElement, store: Store): void {
  store.subscribe((state) => {
    const { dayHasGoneWrong } = state;
    const timetable = h('ol', {}, ...scheduleFor(state).map((block) => row(block, store)));
    const replan = button(dayHasGoneWrong ? 'Actually I’m fine' : 'My day’s gone wrong', () => {
      store.update({ dayHasGoneWrong: !dayHasGoneWrong, finishedBlocks: new Set() });
    });
    replan.dataset.key = 'replan';

    replaceKeepingFocus(
      container,
      h('h3', {}, dayHasGoneWrong ? 'New plan' : 'Today'),
      timetable,
      ...(dayHasGoneWrong ? [] : [commitmentPicker(store)]),
      replan,
    );
  });
}

function row(block: ScheduledBlock, store: Store): HTMLLIElement {
  const checkbox = h('input', {
    type: 'checkbox',
    checked: store.state.finishedBlocks.has(block.id),
    onchange: () => {
      store.update({ finishedBlocks: toggled(store.state.finishedBlocks, block.id) });
    },
  });
  checkbox.dataset.key = block.id;
  const description = h('span', {}, h('b', {}, block.title), h('small', {}, block.note));
  const time = h('time', {}, formatTime(block.startsAt));
  return h('li', {}, h('label', {}, time, description, checkbox));
}

function commitmentPicker(store: Store): HTMLElement {
  const ids = Object.keys(COMMITMENTS) as Commitment[];
  const choices = ids.map((id) => {
    const choice = button(
      COMMITMENTS[id],
      () => {
        store.update({
          commitments: toggled(store.state.commitments, id),
          finishedBlocks: new Set(),
        });
      },
      'chip',
    );
    choice.ariaPressed = String(store.state.commitments.has(id));
    choice.dataset.key = `commitment-${id}`;
    return choice;
  });
  return h(
    'fieldset',
    {},
    h('legend', {}, 'What else have you got on?'),
    h('div', { className: 'chips' }, ...choices),
  );
}
