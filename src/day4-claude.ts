/*
 * Both parts ask the same question: the smallest period p of a string with wildcards ("?").
 * Instructions of length p print s[i] = instr[i % p], so p works if, for each residue class
 * r = i % p, all known colors in that class are the same. Part 1 sums this over lines, part 2
 * asks it once for all lines joined.
 * Observation: a wildcard string has no "transitive" shortcut. "r?b" has no conflict at shift 1
 * (r-?, ?-b) but p = 1 fails because r and b share a class. So a candidate p is checked against
 * the whole class, not only against neighbors p apart: one pass that remembers the first
 * known color per class and stops at the first conflict.
 * Time: O(n * answer) in the worst case. A conflict for p cannot show before index p, and on
 * the real input it shows soon after (max 1938 of 20000 characters), so part 2 does about
 * answer^2 / 2 = 1.9M steps instead of 39M. Space: O(n).
 * Rejected: the FFT approach from wildcard pattern matching. It counts conflicts at every shift d
 * in O(n log n), and p is valid if the count is 0 at every multiple of p. It is asymptotically
 * better, but it needs a hand-written FFT, and early exit already makes the direct scan fast.
 */

const WILDCARD = '?'.charCodeAt(0);

const minPeriod = (barcode: string): number => {
    const n = barcode.length;
    const colors = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
        const code = barcode.charCodeAt(i);
        colors[i] = code === WILDCARD ? 0 : code;
    }

    // Reused across candidates; firstSeen[r] is the color of class r, 0 while unknown.
    const firstSeen = new Uint8Array(n);
    for (let p = 1; p < n; p++) {
        if (hasPeriod(colors, p, firstSeen)) {
            return p;
        }
    }

    return Math.max(n, 1);
};

const hasPeriod = (colors: Uint8Array, p: number, firstSeen: Uint8Array): boolean => {
    firstSeen.fill(0, 0, p);
    for (let i = 0, r = 0; i < colors.length; i++, r = r + 1 === p ? 0 : r + 1) {
        const color = colors[i];
        if (color === 0) {
            continue;
        }
        if (firstSeen[r] === 0) {
            firstSeen[r] = color;
        } else if (firstSeen[r] !== color) {
            return false;
        }
    }

    return true;
};

export const part1 = (lines: string[]): number => {
    return lines.reduce((total, line) => total + minPeriod(line), 0);
}

export const part2 = (lines: string[]): number => {
    return minPeriod(lines.join(''));
}
