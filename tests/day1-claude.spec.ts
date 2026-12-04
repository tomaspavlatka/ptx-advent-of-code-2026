import { part1, part2 } from "@src/day1-claude";
import { readLines } from "@src/shared/line-reader";

describe('day1-claude', () => {
    it.each([
        ['claude.sample1.1', 186276],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(1, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(1))).toBe(129518750);
    });

    it.each([
        ['claude.sample2.1', 193050],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(1, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(1))).toBe(284756420);
    });
});
