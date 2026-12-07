import { part1, part2 } from "@src/day7-claude";
import { readLines } from "@src/shared/line-reader";

describe('day7-claude', () => {
    it.each([
        ['claude.sample1.1', '10185,13797'],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(7, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(7))).toBe('14770,18422');
    });

    it('part 2', () => {
        expect(part2(readLines(7))).toBe('10783,16349');
    });
});
