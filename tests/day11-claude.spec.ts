import { part1, part2 } from "@src/day11-claude";
import { readLines } from "@src/shared/line-reader";

describe('day11-claude', () => {
    it.each([
        ['claude.sample1.1', 3545],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(11, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(11))).toBe(3581454849140);
    });

    it.each([
        ['claude.sample2.1', 40],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(11, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(11))).toBe(209163334932598);
    });
});
