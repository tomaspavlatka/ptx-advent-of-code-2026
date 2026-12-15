import { part1, shortestCrossing } from "@src/day12-claude";
import { readLines } from "@src/shared/line-reader";

describe('day12', () => {
    it.each([
        ['claude.sample1.1', 19472200],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(12, file))).toBe(expected);
    });

    it('part 1, claude.sample1.1 without expansions', () => {
        expect(shortestCrossing(readLines(12, 'claude.sample1.1'), 0)).toBe(40);
    });

    it('part 1', () => {
        expect(part1(readLines(12))).toBe(835352787954866);
    });
});
