import { part1, part2 } from "@src/day1";

describe('day1', () => {
  it('part 1, sample', () => {
    expect(part1(true)).toBe(186276);
  });

  it('part 1', () => {
    expect(part1(false)).toBe(129518750);
  });

  it('part 2, sample', () => {
    expect(part2(true)).toBe(193050);
  });

  it('part 2', () => {
    expect(part2(false)).toBe(284756420);
  });
});
