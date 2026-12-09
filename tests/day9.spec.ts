import { part1, part2 } from "@src/day9";
import { readLines } from "@src/shared/line-reader";

describe('day9', () => {
    it.each([
        ['sample1.1', 1853455],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(9, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(9))).toBe(7942478303);
    });

    it.only.each([
        ['sample2.1', 662985],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(9, file))).toBe(expected);
    });

    it.only('part 2', () => {
        expect(part2(readLines(9))).toBe(5892);
    });
});
