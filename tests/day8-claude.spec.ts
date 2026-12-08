import { part1, part2 } from "@src/day8-claude";
import { readLines } from "@src/shared/line-reader";

describe('day8-claude', () => {
    it.each([
        ['claude.sample1.1', 'dceacbed'],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(8, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(8))).toBe('dthdmkthbqmktvth');
    });

    it.each([
        ['claude.sample2.1', 'edebcaac'],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(8, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(8))).toBe('qtktvdbqmkhtvdbq');
    });
});
