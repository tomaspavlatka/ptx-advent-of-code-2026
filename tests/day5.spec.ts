import { part1, part2, toOctal, toResult } from "@src/day5";
import { readLines } from "@src/shared/line-reader";

describe('day5', () => {
    it.each([
        [9, 11],
        [112, 160],
        [100, 144],
    ])('toOctal, %s', (base, expected) => {
        expect(toOctal(base)).toBe(expected);
    });

    it.each([
        [['9'], 9],
        [['9', '9'], 99],
        [['9', '9', 'bksp'], 9],
        [['9', 'oct', '1->9'], 99],
        [['9','/2','/2'], 2],
        [['9','*9','1->9'], 89],
        [['9','oct','oct'], 13],
        [['9','*9','oct'], 121],
    ])('toResult, %s', (instructions, expected) => {
        expect(toResult(instructions)).toBe(expected);
    });

    it.each([
        ['sample1.1', 4268],
    ])('part 1, %s', (file, expected) => {
        expect(part1(readLines(5, file))).toBe(expected);
    });

    it('part 1', () => {
        expect(part1(readLines(5))).toBe(25836);
    });

    it.each([
        ['sample2.1', 35332647],
    ])('part 2, %s', (file, expected) => {
        expect(part2(readLines(5, file))).toBe(expected);
    });

    it('part 2', () => {
        expect(part2(readLines(5))).toBe(38417765);
    });
});
