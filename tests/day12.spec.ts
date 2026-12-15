import { part1, part2 } from "@src/day12";
import { readLines } from "@src/shared/line-reader";

describe('day12', () => {
    it.only.each([
        ['sample1.1', 19472200],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(12, file))).toBe(expected);
    });

    it.only('part 1', () => {
        expect(part1(readLines(12))).toBe(0);
    });

    it.each([
        ['sample2.1', 0],
    ])('part 2, %s', () => {
        expect(part2()).toBe(0);
    });

    it('part 2', () => {
        expect(part2()).toBe(0);
    });
});
