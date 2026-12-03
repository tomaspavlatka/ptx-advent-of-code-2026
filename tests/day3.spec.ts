import { part1, part2 } from "@src/day3";
import { readLines } from "@src/shared/line-reader";

describe('day3', () => {
  it.each([
    ['sample1.1', 1],
    ['sample1.2', 1],
    ['sample1.3', 2],
    ['sample1.4', 5],
    ['sample1.5', 30],
  ])('part 1, %s', (file, expected) => {
    expect(part1(readLines(3, file))).toBe(expected);
  });

  it('part 1', () => {
    expect(part1(readLines(3))).toBe(316);
  });

  it.each([
    ['sample2.1', 1],
    ['sample2.2', 1],
    ['sample2.3', 6],
    ['sample2.4', 5],
    ['sample2.5', 196],
  ])('part 2, %s', (file, expected) => {
    expect(part2(readLines(3, file))).toBe(expected);
  });

  it('part 2', () => {
    expect(part2(readLines(3))).toBe(1273);
  });
});
