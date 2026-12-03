import { part1, part2 } from "@src/day2";
import { readLines } from "@src/shared/line-reader";

describe('day2', () => {
  it.each([
    ['sample1', 16],
  ])('part 1, %s', (file, expected) => {
    expect(part1(readLines(2, file))).toBe(expected);
  });

  it('part 1', () => {
    expect(part1(readLines(2))).toBe(3743);
  });

  it.each([
    ['sample2', 32],
  ])('part 2, %s', (file, expected) => {
    expect(part2(readLines(2, file))).toBe(expected);
  });

  it('part 2', () => {
    expect(part2(readLines(2))).toBe(6241);
  });
});
