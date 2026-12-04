import { part1, part2 } from "@src/day4";
import { readLines } from "@src/shared/line-reader";

describe('day4', () => {
    it.each([
        ['sample1.1', 3],
        ['sample1.2', 3],
        ['sample1.3', 5],
        ['sample1.4', 4],
        ['sample1.5', 1],
        ['sample1.6', 16],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(4, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(4))).toBe(7902);
    });

    it.each([
        ['sample2.1', 16],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(4, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(4))).toBe(1928);
    });
});
