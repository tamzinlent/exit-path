import { GOALS, type GoalId } from '../content/goals';
import { IDEAS, type Idea } from '../content/ideas';
import { DEADLINES, PEAKS, STAGES, type DeadlineInMonths } from '../content/options';
import type { Peak } from '../planner/schedule';
import { restartFrom, type State, type Store } from '../state';
import { button, h } from './dom';

const TYPING_PAUSE_MS = 350;

/** The sentence at the top of the page. Every red word in it can be changed. */
export function mountSentence(container: HTMLElement, store: Store): void {
  const { state } = store;
  const restart = (changes: Partial<State>) => {
    store.update({ ...restartFrom(store.state.stage), ...changes });
  };

  const thing = textField('What are you building?', state.thing, (value) => {
    store.update({ thing: value });
  });
  const audience = textField('Who is it for?', state.audience, (value) => {
    store.update({ audience: value });
  });
  const stage = dropdown('How far along is it?', stageLabels(), state.stage, (value) => {
    store.update(restartFrom(Number(value)));
  });
  const goal = dropdown('What do you want?', goalLabels(), state.goal, (value) => {
    restart({ goal: value as GoalId });
  });
  const deadline = dropdown(
    'How long have you got?',
    DEADLINES,
    state.deadlineInMonths,
    (value) => {
      store.update({ deadlineInMonths: Number(value) as DeadlineInMonths });
    },
  );
  const peak = dropdown('When do you work best?', PEAKS, state.peak, (value) => {
    store.update({ peak: value as Peak, finishedBlocks: new Set() });
  });

  const form = h(
    'form',
    { className: 'sentence' },
    ...['I’m making ', thing, ' for ', audience, '. It’s ', stage, ', I want ', goal, ' in '],
    ...[deadline, ', and I’m best in ', peak, '.'],
  );
  form.addEventListener('submit', (event) => event.preventDefault());

  const suggest = button('Give me an idea', () => {
    const idea = differentIdea(store.state.thing);
    thing.value = idea.thing;
    audience.value = idea.audience;
    restart(idea);
  });
  container.append(form, suggest);

  const fields = [thing, audience, stage, goal, deadline, peak];
  const fitAll = () => {
    fields.forEach(fitToText);
  };
  store.subscribe((next) => {
    // "Start again" on the last card resets the stage, so keep the dropdown in step.
    stage.value = String(next.stage);
    fitAll();
  });
  // The text changes size with the window, and again when the web font arrives.
  new ResizeObserver(fitAll).observe(container);
  void document.fonts.ready.then(fitAll);
}

function stageLabels(): Record<string, string> {
  return Object.fromEntries(STAGES.map((label, index) => [String(index), label]));
}

function goalLabels(): Record<string, string> {
  return Object.fromEntries(Object.entries(GOALS).map(([id, { label }]) => [id, label]));
}

function differentIdea(currentThing: string): Idea {
  const others = IDEAS.filter((idea) => idea.thing !== currentThing);
  return others[Math.floor(Math.random() * others.length)] ?? IDEAS[0];
}

function textField(
  label: string,
  value: string,
  onChange: (value: string) => void,
): HTMLInputElement {
  const input = h('input', { value, maxLength: 44, autocomplete: 'off', ariaLabel: label });
  let timer: number | undefined;
  input.addEventListener('input', () => {
    fitToText(input);
    clearTimeout(timer);
    timer = window.setTimeout(() => onChange(input.value.trim()), TYPING_PAUSE_MS);
  });
  return input;
}

function dropdown(
  label: string,
  options: Readonly<Record<string, string>>,
  selected: string | number,
  onChange: (value: string) => void,
): HTMLSelectElement {
  const choices = Object.entries(options).map(([value, text]) => h('option', { value }, text));
  const select = h('select', { ariaLabel: label }, ...choices);
  select.value = String(selected);
  select.addEventListener('change', () => onChange(select.value));
  return select;
}

const measuringContext = document.createElement('canvas').getContext('2d');

/** Makes a field exactly as wide as its words, so that it reads as part of the sentence. */
function fitToText(field: HTMLInputElement | HTMLSelectElement): void {
  if (!measuringContext) return;
  const isDropdown = field instanceof HTMLSelectElement;
  const text = isDropdown ? field.selectedOptions[0]?.text : field.value;
  const visibleText = text || 'something';
  const style = getComputedStyle(field);
  const fontSize = parseFloat(style.fontSize);
  measuringContext.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const letterSpacing = (parseFloat(style.letterSpacing) || 0) * visibleText.length;
  const roomForArrow = fontSize * (isDropdown ? 0.86 : 0.14);
  const width = measuringContext.measureText(visibleText).width + letterSpacing + roomForArrow;
  field.style.width = `${Math.ceil(width)}px`;
}
