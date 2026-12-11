/*
 * Part 1: direct simulation. Run each instruction on acc = 2026.
 *
 * Part 2: backward interval propagation (preimage of a set under a
 * piecewise-affine map). Start with the target set {2026} as a list of
 * closed integer intervals and walk the program from the last instruction
 * to the first. For each instruction, the inputs that reach the target are
 *   (cond-region ∩ op⁻¹(target)) ∪ (not-cond-region ∩ target).
 * Both ops are bijections with slope ±1 (`acc + X` is a shift, `X - acc` is
 * a reflection), so an interval maps to one interval and op⁻¹ is exact.
 *
 * Observation: the preimage of a finite set stays finite, so backward never
 * touches infinite intervals. A forward pass would have to split all of ℤ.
 * Each interval can split into a "ran" piece and a "skipped" piece, so the
 * count can double per step; merge() keeps it at ~123k on the real input.
 *
 * Time O(n · K log K) for n instructions and K peak intervals, space O(K).
 *
 * Rejected: brute force over candidate inputs. The answer is ~2·10¹⁴, so
 * any enumeration of individual location IDs is too slow.
 */

type Interval = [number, number];

interface Instruction {
    reflect: boolean;
    x: number;
    cond: Interval;
    notCond: Interval[];
}

const parse = (line: string): Instruction => {
    // "acc = acc + X" or "X - acc", optionally followed by "if acc < Y" / "if acc > Y"
    const m = line.match(/^acc = (?:acc \+ (-?\d+)|(-?\d+) - acc)(?: if acc ([<>]) (-?\d+))?$/);
    if (!m) {
        throw new Error(`Bad instruction: ${line}`);
    }
    const reflect = m[2] !== undefined;
    const x = Number(reflect ? m[2] : m[1]);

    let cond: Interval = [-Infinity, Infinity];
    let notCond: Interval[] = [];
    if (m[3] !== undefined) {
        const y = Number(m[4]);
        cond = m[3] === '<' ? [-Infinity, y - 1] : [y + 1, Infinity];
        notCond = m[3] === '<' ? [[y, Infinity]] : [[-Infinity, y]];
    }
    return { reflect, x, cond, notCond };
};

const holds = (acc: number, [lo, hi]: Interval): boolean => acc >= lo && acc <= hi;

const apply = (acc: number, ins: Instruction): number => ins.reflect ? ins.x - acc : acc + ins.x;

const inverse = ([lo, hi]: Interval, ins: Instruction): Interval =>
    ins.reflect ? [ins.x - hi, ins.x - lo] : [lo - ins.x, hi - ins.x];

const intersect = ([aLo, aHi]: Interval, [bLo, bHi]: Interval): Interval | null => {
    const lo = Math.max(aLo, bLo);
    const hi = Math.min(aHi, bHi);
    return lo <= hi ? [lo, hi] : null;
};

const merge = (intervals: Interval[]): Interval[] => {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
    const result: Interval[] = [];
    for (const [lo, hi] of sorted) {
        const last = result[result.length - 1];
        if (last && lo <= last[1] + 1) {
            last[1] = Math.max(last[1], hi);
        } else {
            result.push([lo, hi]);
        }
    }
    return result;
};

const preimage = (target: Interval[], ins: Instruction): Interval[] => {
    const result: Interval[] = [];
    for (const t of target) {
        const run = intersect(inverse(t, ins), ins.cond);
        if (run) {
            result.push(run);
        }
        for (const nc of ins.notCond) {
            const skip = intersect(t, nc);
            if (skip) {
                result.push(skip);
            }
        }
    }
    return merge(result);
};

const ITEM = 2026;

export const part1 = (lines: string[]): number => {
    return lines.map(parse).reduce((acc, ins) => holds(acc, ins.cond) ? apply(acc, ins) : acc, ITEM);
}

export const part2 = (lines: string[]): number => {
    const inputs = lines.map(parse).reduceRight<Interval[]>(preimage, [[ITEM, ITEM]]);
    return inputs.reduce((sum, [lo, hi]) => sum + hi - lo + 1, 0);
}
