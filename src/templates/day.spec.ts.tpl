import { part1, part2 } from "@src/day{number}";
import { readLines } from "@src/shared/line-reader";

describe('day{number}', () => {
    it.only.each([
        ['sample1.1', 3],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines({number}, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines({number}))).toBe(1029);
    });

    it.each([
        ['sample2.1', 6],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines({number}, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines({number}))).toBe(5892);
    });
});
