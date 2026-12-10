import { describe, expect, it } from 'vitest';
import getDraggedRange from './getDraggedRange';

describe('getDraggedRange', () => {
  it('applies each displacement to the range captured on press', () => {
    const start = Object.freeze([20, 60]);
    expect(getDraggedRange(start, 10, 0, 100, 1)).to.deep.equal([30, 70]);
    expect(getDraggedRange(start, -5, 0, 100, 1)).to.deep.equal([15, 55]);
    expect(getDraggedRange(start, 0, 0, 100, 1)).to.deep.equal([20, 60]);
  });

  it('stops both endpoints together at either bound', () => {
    expect(getDraggedRange([20, 60], -80, 0, 100, 1)).to.deep.equal([0, 40]);
    expect(getDraggedRange([20, 60], 80, 0, 100, 1)).to.deep.equal([60, 100]);
    expect(getDraggedRange([0, 100], 10, 0, 100, 1)).to.deep.equal([0, 100]);
  });

  it('shifts the starting range back inside bounds that shrank during the drag', () => {
    expect(getDraggedRange([20, 60], 0, 0, 50, 1)).to.deep.equal([10, 50]);
    expect(getDraggedRange([20, 60], 0, 30, 100, 1)).to.deep.equal([30, 70]);
  });

  it('snaps the displacement in whole steps from the starting values', () => {
    expect(getDraggedRange([2.5, 6.5], 0.9, 0.5, 11.5, 2)).to.deep.equal([2.5, 6.5]);
    expect(getDraggedRange([2.5, 6.5], 1.1, 0.5, 11.5, 2)).to.deep.equal([4.5, 8.5]);
    expect(getDraggedRange([2.5, 6.5], 10, 0.5, 11.5, 2)).to.deep.equal([6.5, 10.5]);
  });

  it('preserves decimal endpoints when a step lands exactly on a bound', () => {
    expect(getDraggedRange([0.1, 0.2], 0.5, 0, 0.3, 0.1)).to.deep.equal([0.2, 0.3]);
    expect(getDraggedRange([-2e-8, 1e-8], -1, -3e-8, 1, 1e-8)).to.deep.equal([-3e-8, 0]);
  });

  it('rounds half-steps like a thumb drag', () => {
    expect(getDraggedRange([20, 60], 0.5, 0, 100, 1)).to.deep.equal([21, 61]);
    expect(getDraggedRange([20, 60], -0.5, 0, 100, 1)).to.deep.equal([20, 60]);
    // 0.15 / 0.1 is just below 1.5 in floating point, so it rounds down.
    expect(getDraggedRange([0.3, 0.6], 0.15, 0, 1, 0.1)).to.deep.equal([0.4, 0.7]);
    expect(getDraggedRange([0.3, 0.6], -0.15, 0, 1, 0.1)).to.deep.equal([0.2, 0.5]);
  });

  it('steps back inside the bounds when rounding goes past them', () => {
    // 39.6 rounds to 40, past the 39.8 room above; -19.6 rounds to -20, past the 19.6 below.
    expect(getDraggedRange([20, 60], 39.6, 0, 99.8, 1)).to.deep.equal([59, 99]);
    expect(getDraggedRange([19.6, 60], -19.6, 0, 100, 1)).to.deep.equal([0.6, 41]);
  });

  it('chooses the closest in-bounds pair of marks with the starting width', () => {
    const marks = [0.8, 0.6, 0.1, 0.2, 0.4, 0.7, 0.9, 1.1];
    // 0.6 is closest to the requested start, but 0.6 + 0.3 exceeds the upper bound.
    expect(getDraggedRange([0.1, 0.4], 0.5, 0.1, 0.8, marks)).to.deep.equal([0.4, 0.7]);
    expect(getDraggedRange([0.4, 0.7], -0.3, 0.1, 0.8, marks)).to.deep.equal([0.1, 0.4]);
  });

  it('prefers the higher pair of marks on a tie, regardless of mark order', () => {
    const marks = [60, 40, 20, 0];
    expect(getDraggedRange([0, 20], 10, 0, 60, marks)).to.deep.equal([20, 40]);
    expect(getDraggedRange([20, 40], -10, 0, 60, marks)).to.deep.equal([20, 40]);
  });

  it('matches marks that differ by a floating-point rounding error', () => {
    // [0, 0.1, 0.2, 0.30000000000000004, 0.4]
    const marks = Array.from({ length: 5 }, (_, i) => i * 0.1);
    expect(getDraggedRange([0, 0.2], 0.1, 0, 0.4, marks)).to.deep.equal([0.1, marks[3]]);
    expect(getDraggedRange([0.1, marks[3]], 0.1, 0, 0.4, marks)).to.deep.equal([0.2, 0.4]);
  });

  it('keeps the original range when no other pair of marks has the same width', () => {
    const marks = [0, 20, 35, 60, 100];
    expect(getDraggedRange([20, 35], 50, 0, 100, marks)).to.deep.equal([20, 35]);
  });
});
