/*
 * Both parts: map each wanted position back to a position in the seed
 * (recursive index back-mapping, no string is built).
 *
 * Observation: after step k the string has L(k) = L0 + k(k+1)/2 letters. A position p in the
 * block added by step N (offset j = p - L(N-1), 1..N) is a copy of position 2N - j, because
 * step N copies positions N..2N-1 in reverse. That source position is about 2*sqrt(2p), so a
 * position near 1e14 reaches the seed in a few jumps. N comes from the quadratic formula.
 *
 * Time: O(len * d) where d is the jump count (about log log p). Space: O(len).
 *
 * Alternative: build the string step by step. It works for part 1, but part 2 needs about
 * 1.4e7 steps and a 1e14-letter string, which does not fit in memory.
 */

const OFFSET_PART2 = 100_000_000_000_000;

interface Params {
    seed: string;
    start: number;
    length: number;
}

const parse = (lines: string[]): Params => {
    const value = (line: string) => line.split(': ')[1];
    return {
        seed: value(lines[0]),
        start: Number(value(lines[1])),
        length: Number(value(lines[2])),
    };
}

// Assumes seed length >= 5, so step N always copies from letters that already exist.
const letterAt = (seed: string, position: number): string => {
    const base = seed.length;
    const lengthAfter = (step: number) => base + (step * (step + 1)) / 2;

    let p = position;
    while (p > base) {
        // Smallest N with lengthAfter(N) >= p; the float estimate can be off by one.
        let n = Math.ceil((-1 + Math.sqrt(1 + 8 * (p - base))) / 2);
        while (lengthAfter(n) < p) n++;
        while (n > 1 && lengthAfter(n - 1) >= p) n--;

        const offset = p - lengthAfter(n - 1);
        p = 2 * n - offset;
    }
    return seed[p - 1];
}

const password = ({ seed, start, length }: Params): string => {
    let result = '';
    for (let i = 0; i < length; i++) {
        result += letterAt(seed, start + i);
    }
    return result;
}

export const part1 = (lines: string[]): string => {
    return password(parse(lines));
}

export const part2 = (lines: string[]): string => {
    const params = parse(lines);
    return password({ ...params, start: params.start + OFFSET_PART2 });
}
