import { part1, part2 } from "@src/day3-claude";
import { readLines } from "@src/shared/line-reader";

describe('day3-claude', () => {
    it.each([
        ['claude.sample1.1', 1],
        ['claude.sample1.2', 1],
        ['claude.sample1.3', 1],
        ['claude.sample1.4', 1],
        ['claude.sample1.5', 2],
        ['claude.sample1.6', 2],
        ['claude.sample1.7', 2],
        ['claude.sample1.8', 2],
        ['claude.sample1.9', 5],
        ['claude.sample1.10', 30],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(3, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(3))).toBe(316);
    });

    it.each([
        ['claude.sample2.1', 1],
        ['claude.sample2.2', 1],
        ['claude.sample2.3', 1],
        ['claude.sample2.4', 1],
        ['claude.sample2.5', 6],
        ['claude.sample2.6', 6],
        ['claude.sample2.7', 5],
        ['claude.sample2.8', 196],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(3, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(3))).toBe(1273);
    });
});
