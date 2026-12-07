import { part1, part2 } from "@src/day5-claude";
import { readLines } from "@src/shared/line-reader";

describe('day5-claude', () => {
    it.each([
        ['claude.sample1.1', 4268],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(5, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(5))).toBe(25836);
    });

    it.each([
        ['claude.sample2.1', 35332647],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(5, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(5))).toBe(38417765);
    });
});
