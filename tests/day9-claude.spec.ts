import { part1, part2 } from "@src/day9-claude";
import { readLines } from "@src/shared/line-reader";

describe('day9-claude', () => {
    it.each([
        ['claude.sample1.1', 290521],
        ['claude.sample1.2', 50104],
        ['claude.sample1.3', 1853455],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(9, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(9))).toBe(7942478303);
    });

    it.each([
        ['claude.sample2.1', 662985],
        ['claude.sample2.2', 2663193],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(9, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(9))).toBe(8743376654);
    });
});
