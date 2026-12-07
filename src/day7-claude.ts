/*
 * Each line is a linear equation per axis: "A is at x,y" gives A = c, "A is dx,dy from B" gives
 * A - B = d, "A is between B and C" gives 2A - B - C = 0. Both parts solve this linear system
 * with Gauss-Jordan elimination (reduced row echelon form) over exact fractions, then read the
 * target's row. x and y have the same coefficients, so one elimination solves both axes: each row
 * carries a right-hand side per axis.
 *
 * Observation: part 2 cannot be solved by evaluation from the known points. X depends on GQ and
 * RWFWJK, and no line defines them. But other lines (GQJ, WHMBV, QGKM) relate them, and the two
 * unknowns cancel in the sum. A target is determined when its row in the reduced form has no
 * free variables left.
 *
 * Time O(r * n) row operations per equation, r = rows so far, n = row length (rows stay sparse
 * here). Space O(r * n).
 *
 * Alternative: a memoized DFS that evaluates each location from its definition (as in a
 * spreadsheet). It solves part 1, but fails on part 2 at the first undefined name. Bidirectional
 * constraint propagation (also derive B from A and d) resolves only 313 of 877 names, and not X,
 * because every rule on the path has two unknowns.
 */

type Fraction = { num: bigint; den: bigint };

const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));

const fraction = (num: bigint, den = 1n): Fraction => {
    const sign = den < 0n ? -1n : 1n;
    const g = gcd(num, den) || 1n;
    return { num: (sign * num) / g, den: (sign * den) / g };
};

const sub = (a: Fraction, b: Fraction): Fraction => fraction(a.num * b.den - b.num * a.den, a.den * b.den);
const mul = (a: Fraction, b: Fraction): Fraction => fraction(a.num * b.num, a.den * b.den);
const div = (a: Fraction, b: Fraction): Fraction => fraction(a.num * b.den, a.den * b.num);

// One equation: sum(coefs[v] * v) = rhs, with one right-hand side per axis.
type Row = { coefs: Map<string, Fraction>; rhs: [Fraction, Fraction] };

const AT = /^([A-Z]+) is at (-?\d+),(-?\d+)$/;
const OFFSET = /^([A-Z]+) is ([+-]\d+),([+-]\d+) from ([A-Z]+)$/;
const BETWEEN = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/;

const toRow = (line: string): Row => {
    const zero = fraction(0n);
    let m: RegExpMatchArray | null;
    if ((m = line.match(AT))) {
        return {
            coefs: new Map([[m[1], fraction(1n)]]),
            rhs: [fraction(BigInt(m[2])), fraction(BigInt(m[3]))],
        };
    }
    if ((m = line.match(OFFSET))) {
        return {
            coefs: new Map([[m[1], fraction(1n)], [m[4], fraction(-1n)]]),
            rhs: [fraction(BigInt(m[2])), fraction(BigInt(m[3]))],
        };
    }
    if ((m = line.match(BETWEEN))) {
        // Map.set adds, so "A is between B and B" still gives 2A - 2B = 0.
        const coefs = new Map([[m[1], fraction(2n)]]);
        for (const name of [m[2], m[3]]) {
            coefs.set(name, sub(coefs.get(name) ?? zero, fraction(1n)));
        }
        return { coefs, rhs: [zero, zero] };
    }
    throw new Error(`Cannot parse: ${line}`);
};

// row -= factor * pivotRow, and drop the coefficients that become 0.
const subtractRow = (row: Row, pivotRow: Row, factor: Fraction): void => {
    for (const [name, coef] of pivotRow.coefs) {
        const next = sub(row.coefs.get(name) ?? fraction(0n), mul(factor, coef));
        if (next.num === 0n) {
            row.coefs.delete(name);
        } else {
            row.coefs.set(name, next);
        }
    }
    row.rhs = [sub(row.rhs[0], mul(factor, pivotRow.rhs[0])), sub(row.rhs[1], mul(factor, pivotRow.rhs[1]))];
};

// Incremental Gauss-Jordan: every stored row has coefficient 1 at its pivot and 0 at all other pivots.
const solve = (lines: string[]): Map<string, Row> => {
    const pivots = new Map<string, Row>();

    for (const line of lines) {
        const row = toRow(line);

        for (const name of [...row.coefs.keys()]) {
            const pivotRow = pivots.get(name);
            const coef = row.coefs.get(name);
            if (pivotRow && coef) {
                subtractRow(row, pivotRow, coef);
            }
        }

        const first = row.coefs.entries().next();
        if (first.done) {
            if (row.rhs[0].num !== 0n || row.rhs[1].num !== 0n) {
                throw new Error(`Contradiction at: ${line}`);
            }
            continue;
        }

        const [pivot, coef] = first.value;
        for (const [name, c] of row.coefs) {
            row.coefs.set(name, div(c, coef));
        }
        row.rhs = [div(row.rhs[0], coef), div(row.rhs[1], coef)];

        for (const other of pivots.values()) {
            const c = other.coefs.get(pivot);
            if (c) {
                subtractRow(other, row, c);
            }
        }
        pivots.set(pivot, row);
    }

    return pivots;
};

const locate = (lines: string[], target: string): string => {
    const row = solve(lines).get(target);
    if (!row || row.coefs.size !== 1) {
        throw new Error(`Location is not determined: ${target}`);
    }

    return row.rhs.map(({ num, den }) => {
        if (den !== 1n) {
            throw new Error(`Location is not on the integer grid: ${target}`);
        }
        return num.toString();
    }).join(',');
};

export const part1 = (lines: string[]): string => {
    return locate(lines, 'SHOVEL');
};

export const part2 = (lines: string[]): string => {
    return locate(lines, 'X');
};
