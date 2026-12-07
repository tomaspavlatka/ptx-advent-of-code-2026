import { part1, part2 } from "@src/day6";
import { readLines } from "@src/shared/line-reader";

describe('day6', () => {
    it.each([
        ['sample1.1', 6],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(6, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(6))).toBe(1315);
    });

    it.each([
        ['sample2.1', '12,22'],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(6, file), true)).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(6), false)).toBe('33,51');
    });
});
