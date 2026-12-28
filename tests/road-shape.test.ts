import { describe, expect, it } from 'vitest';
import { roadShape } from '../src/ui/road-shape';

describe('roadShape', () => {
  it('winds down the page on a phone and across it on a laptop', () => {
    expect(roadShape(390).isVertical).toBe(true);
    expect(roadShape(1440).isVertical).toBe(false);
  });

  it.each([320, 390, 768, 1440, 2560])('stays on the screen at %ipx wide', (width) => {
    const { segments, height } = roadShape(width);
    // The last pair of numbers in each command is where that stretch of road ends.
    const ends = segments.map((segment) => segment.slice(1).split(' ').slice(-2).map(Number));
    for (const [x = NaN, y = NaN] of ends) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(width);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(height);
    }
  });

  it('has a start, a stretch to each milestone, and one to the exit', () => {
    expect(roadShape(1440).segments).toHaveLength(7);
  });
});
