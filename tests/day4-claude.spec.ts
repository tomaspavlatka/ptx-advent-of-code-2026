import { part1, part2 } from "@src/day4-claude";
import { readLines } from "@src/shared/line-reader";

describe('day4-claude', () => {
    it.each([
        ['claude.sample1.1', 16],
        ['claude.sample1.2', 3],
        ['claude.sample1.3', 2],
        ['claude.sample1.4', 5],
        ['claude.sample1.5', 4],
        ['claude.sample1.6', 1],
        ['claude.sample1.7', 1],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(4, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(4))).toBe(7902);
    });

    it.each([
        ['claude.sample2.1', 16],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(4, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(4))).toBe(1928);
    });
});
