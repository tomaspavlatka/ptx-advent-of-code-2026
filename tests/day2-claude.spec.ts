import { part1, part2 } from "@src/day2-claude";
import { readLines } from "@src/shared/line-reader";

describe('day2-claude', () => {
    it.each([
        ['claude.sample1.1', 16],
        ['claude.sample1.2', 11],
        ['claude.sample1.3', 30],
        ['claude.sample1.4', 35],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(2, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(2))).toBe(3743);
    });

    it.each([
        ['claude.sample2.1', 32],
        ['claude.sample2.2', 33],
        ['claude.sample2.3', 55],
        ['claude.sample2.4', 103],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(2, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(2))).toBe(6241);
    });
});
