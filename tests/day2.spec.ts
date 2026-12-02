import { part1, part2 } from "@src/day2";

describe('day2', () => {
  it('part 1, sample', () => {
    expect(part1(true)).toBe(16);
  });

  it('part 1', () => {
    expect(part1(false)).toBe(3743);
  });

  it('part 2, sample', () => {
    expect(part2(true)).toBe(32);
  });

  it('part 2', () => {
    expect(part2(false)).toBe(6241);
  });
});
