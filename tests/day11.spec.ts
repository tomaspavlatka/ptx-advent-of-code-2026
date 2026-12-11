import { part1, part2 } from "@src/day11";
import { readLines } from "@src/shared/line-reader";

describe('day11', () => {
    it.each([
        ['sample1.1', 3545],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(11, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(11))).toBe(3581454849140);
    });

    it.each([
        ['sample2.1', 40],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(11, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(11))).toBe(209163334932598);
    });
});
