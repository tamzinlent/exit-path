import { MILESTONES_PER_GOAL } from '../content/goals';
import { formatDate, milestoneDate } from '../planner/milestones';
import { hasFinished, milestonesFor, type State, type Store } from '../state';
import { h, prefersReducedMotion, svg } from './dom';
import { roadShape, type RoadShape } from './road-shape';

const TARMAC = '#141212';
const FINISHED = '#f0231c';
const EASING = 0.06;
const CLOSE_ENOUGH = 0.0008;
/** Ticking off all of today's work gets the runner this far towards the next milestone. */
const FURTHEST_WITHOUT_FINISHING = 0.68;
const CONFETTI_COLOURS = ['#f0231c', '#ff9fcb', '#ffffff', '#2f2bff'];

interface DrawnRoad {
  shape: RoadShape;
  tarmac: SVGPathElement;
  finished: SVGPathElement;
  runner: SVGGElement;
  length: number;
  /** How far along the road each milestone is, from 0 to 1. */
  milestonePositions: number[];
  milestoneButtons: HTMLButtonElement[];
}

export class Road {
  readonly #container: HTMLElement;
  readonly #store: Store;
  readonly #workDone: () => number;
  #drawing: DrawnRoad | undefined;
  #runnerAt = 0;
  #runnerGoingTo = 0;
  #frame = 0;
  #wasFinished = false;

  /** `workDone` gives the share of today's work that's been ticked off, from 0 to 1. */
  constructor(container: HTMLElement, store: Store, workDone: () => number) {
    this.#container = container;
    this.#store = store;
    this.#workDone = workDone;
    new ResizeObserver(() => {
      this.#draw();
    }).observe(container);
    store.subscribe((state) => {
      this.#draw();
      const finished = hasFinished(state);
      if (finished && !this.#wasFinished) this.#throwConfetti();
      this.#wasFinished = finished;
    });
  }

  #draw(): void {
    const width = this.#container.clientWidth;
    if (width === 0) return;

    const shape = roadShape(width);
    const path = shape.segments.join('');
    const thickness = shape.isVertical ? 38 : Math.max(40, width * 0.036);
    const line = (stroke: string, strokeWidth: number, extra = {}) =>
      svg('path', { d: path, fill: 'none', stroke, 'stroke-width': strokeWidth, ...extra });
    const tarmac = line(TARMAC, thickness, { 'stroke-linecap': 'round' });
    const finished = line(FINISHED, thickness, { 'stroke-linecap': 'round' });
    const markings = line('#fff', shape.isVertical ? 3 : 4, { 'stroke-dasharray': '17 15' });
    const runner = drawRunner();
    const length = tarmac.getTotalLength();
    finished.style.strokeDasharray = String(length);
    const exit = drawExit(tarmac.getPointAtLength(length), shape.isVertical ? 0.92 : 1.25);

    const milestonePositions = Array.from({ length: MILESTONES_PER_GOAL }, (_, i) => {
      const roadSoFar = shape.segments.slice(0, i + 2).join('');
      return svg('path', { d: roadSoFar }).getTotalLength() / length;
    });
    const milestoneButtons = milestonePositions.map((position, i) =>
      this.#milestoneButton(i, tarmac.getPointAtLength(length * position), shape, width),
    );

    const picture = svg(
      'svg',
      { viewBox: `0 0 ${width} ${shape.height}`, 'aria-hidden': 'true' },
      ...[tarmac, finished, markings, exit, runner],
    );
    const focusedIndex = this.#drawing?.milestoneButtons.indexOf(
      document.activeElement as HTMLButtonElement,
    );
    this.#container.style.height = `${shape.height}px`;
    this.#container.replaceChildren(picture, ...milestoneButtons);
    if (focusedIndex !== undefined) milestoneButtons[focusedIndex]?.focus({ preventScroll: true });

    this.#drawing = {
      shape,
      tarmac,
      finished,
      runner,
      length,
      milestonePositions,
      milestoneButtons,
    };
    this.#placeRunner();
    this.#sendRunner();
  }

  #milestoneButton(
    index: number,
    position: DOMPoint,
    shape: RoadShape,
    roadWidth: number,
  ): HTMLButtonElement {
    const { state } = this.#store;
    const title = milestonesFor(state)[index]?.title ?? '';
    const date = formatDate(milestoneDate(index, state.deadlineInMonths, new Date()));
    const done = index < state.milestonesDone;

    const label = h(
      'span',
      { className: `milestone-label ${labelSide(shape, position)}` },
      h('b', {}, title),
      h('small', {}, date),
    );
    if (shape.isVertical) label.style.left = `${roadWidth * 0.47 - position.x + 22}px`;

    const milestone = h(
      'button',
      {
        type: 'button',
        className: 'milestone',
        ariaLabel: `Milestone ${index + 1}: ${title}, by ${date}${done ? ', done' : ''}`,
        ariaPressed: String(index === state.selectedMilestone),
        onclick: () => {
          this.#store.update({ selectedMilestone: index });
        },
      },
      h('i', {}, String(index + 1)),
      label,
    );
    milestone.classList.toggle('is-done', done);
    milestone.style.left = `${position.x}px`;
    milestone.style.top = `${position.y}px`;
    return milestone;
  }

  /** Where the runner should be: at the last finished milestone, plus a bit for today's work. */
  #targetPosition(state: State, { milestonePositions, shape }: DrawnRoad): number {
    if (hasFinished(state)) return 1;
    const roomToStand = shape.isVertical ? 0.052 : 0.03;
    const justPast = (milestonesDone: number): number => {
      const position = milestonePositions[milestonesDone - 1];
      return position === undefined ? 0 : position + roomToStand;
    };
    const from = justPast(state.milestonesDone);
    const to = justPast(state.milestonesDone + 1);
    return from + (to - from) * this.#workDone() * FURTHEST_WITHOUT_FINISHING;
  }

  #sendRunner(): void {
    if (!this.#drawing) return;
    this.#runnerGoingTo = this.#targetPosition(this.#store.state, this.#drawing);
    cancelAnimationFrame(this.#frame);
    if (prefersReducedMotion()) {
      this.#runnerAt = this.#runnerGoingTo;
      this.#placeRunner();
      return;
    }
    const step = (): void => {
      const distance = this.#runnerGoingTo - this.#runnerAt;
      const hasArrived = Math.abs(distance) < CLOSE_ENOUGH;
      this.#runnerAt = hasArrived ? this.#runnerGoingTo : this.#runnerAt + distance * EASING;
      this.#placeRunner();
      this.#drawing?.runner.classList.toggle('is-running', !hasArrived);
      if (!hasArrived) this.#frame = requestAnimationFrame(step);
    };
    step();
  }

  #placeRunner(): void {
    if (!this.#drawing) return;
    const { tarmac, finished, runner, length, shape } = this.#drawing;
    const distance = length * this.#runnerAt;
    const here = tarmac.getPointAtLength(distance);
    const ahead = tarmac.getPointAtLength(Math.min(length, distance + 4));
    const size = shape.isVertical ? 0.86 : 1.18;
    const facing = ahead.x < here.x - 0.2 ? -1 : 1;
    runner.setAttribute(
      'transform',
      `translate(${here.x} ${here.y + 8}) scale(${facing * size} ${size})`,
    );
    finished.style.strokeDashoffset = String(length * (1 - this.#runnerAt));
  }

  #throwConfetti(): void {
    if (prefersReducedMotion() || !this.#drawing) return;
    const { tarmac, length } = this.#drawing;
    const exit = tarmac.getPointAtLength(length);
    for (let i = 0; i < 34; i++) {
      const piece = h('i', { className: 'confetti' });
      piece.style.left = `${exit.x}px`;
      piece.style.top = `${exit.y}px`;
      piece.style.background = CONFETTI_COLOURS[i % CONFETTI_COLOURS.length] ?? TARMAC;
      piece.style.setProperty('--drift', `${(Math.random() - 0.75) * 620}px`);
      piece.style.setProperty('--rise', `${-80 - Math.random() * 330}px`);
      piece.style.setProperty('--spin', `${Math.random() * 500}deg`);
      piece.style.setProperty('--delay', `${Math.random() * 0.25}s`);
      piece.addEventListener('animationend', () => {
        piece.remove();
      });
      this.#container.append(piece);
    }
  }
}

function labelSide({ isVertical, height }: RoadShape, { y }: DOMPoint): string {
  if (isVertical) return 'beside';
  return y > height / 2 ? 'below' : 'above';
}

const RUNNER_LIMBS = 'M4-37-9-24M3-36 13-26 23-31M4-37-2-17M-2-17 9-10 4 2M-2-17-11-5-24-7';

/** A red runner with a white outline, facing right, with their feet at the origin. */
function drawRunner(): SVGGElement {
  const body = (colour: string, limbs: number, outline: number) =>
    svg(
      'g',
      { stroke: colour, fill: colour, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
      svg('circle', { cx: 9, cy: -47, r: 7.5, 'stroke-width': outline }),
      svg('path', { d: RUNNER_LIMBS, fill: 'none', 'stroke-width': limbs }),
    );
  const figure = svg('g', { class: 'runner' }, body('#fff', 15, 7), body(FINISHED, 8.5, 0));
  return svg('g', {}, figure);
}

function drawExit({ x, y }: DOMPoint, scale: number): SVGGElement {
  const sign = svg('text', { x: 1, y: -85, fill: '#fff', class: 'exit-sign' });
  sign.textContent = 'EXIT';
  return svg(
    'g',
    { transform: `translate(${x} ${y}) scale(${scale})` },
    svg('path', { fill: TARMAC, d: 'M-31 20V-74H33V20Z' }),
    svg('path', { fill: '#ffd92e', d: 'M-22 20V-65H24V20Z' }),
    svg('path', { fill: '#fff', d: 'M-22 20V-65L9-56V30Z' }),
    svg('circle', { cx: 1, cy: -17, r: 3.4, fill: TARMAC }),
    svg('path', { fill: FINISHED, d: 'M-31-101H33V-80H-31Z' }),
    sign,
  );
}
