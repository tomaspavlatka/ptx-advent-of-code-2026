import { part1, part2 } from "@src/day10-claude";
import { readLines } from "@src/shared/line-reader";

describe('day10-claude', () => {
    it.each([
        ['claude.sample1.1', 48384],
        ['claude.sample1.2', 28],
        ['claude.sample1.3', 36],
        ['claude.sample1.4', 48],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(10, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(10))).toBe(31585075200);
    });

    it.each([
        ['claude.sample2.1', 21 * 16 * 34],
        ['claude.sample2.2', 21],
        ['claude.sample2.3', 16],
        ['claude.sample2.4', 34],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(10, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(10))).toBe(670680000);
    });
});
