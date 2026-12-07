import { part1, part2 } from "@src/day6-claude";
import { readLines } from "@src/shared/line-reader";

describe('day6-claude', () => {
    it.each([
        ['claude.sample1.1', 6],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(6, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(6))).toBe(1315);
    });

    it.each([
        ['claude.sample2.1', '12,22'],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(6, file), { 1: [11, 20], 2: [10, 22], 3: [12, 20] }, 7)).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(6))).toBe('33,51');
    });
});
