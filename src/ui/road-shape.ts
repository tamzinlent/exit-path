/**
 * Works out where the road goes. There's no drawing in here, so it can be tested without a browser.
 */
import { MILESTONES_PER_GOAL } from '../content/goals';

export interface Point {
  x: number;
  y: number;
}

export interface RoadShape {
  /** One SVG path command per stretch of road. The first one is only the starting point. */
  segments: string[];
  height: number;
  isVertical: boolean;
}

const VERTICAL_BELOW_WIDTH = 760;
const VERTICAL_HEIGHT = 700;

/** On a wide screen the road runs left to right. On a phone it winds down the page. */
export function roadShape(width: number): RoadShape {
  return width < VERTICAL_BELOW_WIDTH ? verticalRoad(width) : horizontalRoad(width);
}

const stops = Array.from({ length: MILESTONES_PER_GOAL }, (_, index) => index);

function horizontalRoad(width: number): RoadShape {
  const height = Math.max(400, width * 0.33);
  const upper = 112;
  const lower = height - 108;
  const start: Point = { x: width * 0.03, y: lower };
  const milestones = stops.map((i): Point => ({
    x: width * (0.135 + i * 0.178),
    y: i % 2 === 0 ? upper : lower,
  }));
  const exit: Point = { x: width * 0.95, y: height * 0.62 };

  const segments = joinStops([start, ...milestones, exit], (from, to, i) => {
    if (i === 0) {
      return [
        { x: from.x + width * 0.03, y: from.y - height * 0.4 },
        { x: to.x - width * 0.05, y: to.y },
      ];
    }
    if (i === MILESTONES_PER_GOAL) {
      return [
        { x: from.x + width * 0.05, y: from.y },
        { x: to.x - width * 0.05, y: to.y },
      ];
    }
    const middle = (from.x + to.x) / 2;
    return [
      { x: middle, y: from.y },
      { x: middle, y: to.y },
    ];
  });
  return { segments, height, isVertical: false };
}

function verticalRoad(width: number): RoadShape {
  const height = VERTICAL_HEIGHT;
  const start: Point = { x: width * 0.15, y: 46 };
  const milestones = stops.map((i): Point => ({
    x: width * (i % 2 === 0 ? 0.34 : 0.12),
    y: 136 + i * 108,
  }));
  const exit: Point = { x: width * 0.17, y: height - 38 };

  const segments = joinStops([start, ...milestones, exit], (from, to, i) => {
    if (i === 0) {
      return [
        { x: from.x + width * 0.12, y: from.y },
        { x: to.x, y: from.y + 26 },
      ];
    }
    if (i === MILESTONES_PER_GOAL) {
      return [
        { x: from.x, y: from.y + 66 },
        { x: to.x + width * 0.12, y: to.y },
      ];
    }
    const middle = (from.y + to.y) / 2;
    return [
      { x: from.x, y: middle },
      { x: to.x, y: middle },
    ];
  });
  return { segments, height, isVertical: true };
}

type ControlPoints = [Point, Point];

/** Joins each stop to the next with a Bézier curve. */
function joinStops(
  points: readonly Point[],
  controlPoints: (from: Point, to: Point, index: number) => ControlPoints,
): string[] {
  return points.map((to, i) => {
    const from = points[i - 1];
    if (!from) return `M${pair(to)}`;
    const [first, second] = controlPoints(from, to, i - 1);
    return `C${pair(first)} ${pair(second)} ${pair(to)}`;
  });
}

const pair = ({ x, y }: Point): string => `${x} ${y}`;
