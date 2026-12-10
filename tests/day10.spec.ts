import { part1, part2 } from "@src/day10";
import { readLines } from "@src/shared/line-reader";

describe('day10', () => {
    it.each([
        ['sample1.1', 28],
        ['sample1.2', 48384],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(10, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(10))).toBe(31585075200);
    });

    it.each([
        ['sample2.1', 11424],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(10, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(10))).toBe(670680000);
    });
});
