/*
 * The waypoints repeat every 6, so the robot's state is only its color index (0..5), not its
 * position. Moving from color `at` to color `to` covers ((to - at - 1) mod 6) + 1, a value in
 * 1..6: the same color is 6, the next color is 1.
 * Part 1: a simulation that sums that distance over the program.
 * Part 2: a greedy simulation over color counts (a counting multiset). From color `at` the
 * furthest target is `at` itself (6), then `at - 1` (5), and so on, so each step tries those
 * 6 colors in that order and takes the first one with a count left.
 * Observation: the order of the program does not matter in part 2, only how many of each color
 * it has. So the state is 6 counters instead of a list to search and remove from.
 * Time: O(n) for part 1, O(6n) for part 2. Space: O(1) beyond the input.
 * Rejected: building the rearranged program as a string and running part 1 on it. It works,
 * but it keeps a second copy of the input only to sum the same distances again.
 */

const COLORS = 'roygbv';
const CYCLE = COLORS.length;

// JavaScript's % keeps the sign of the left side, so -1 % 6 is -1, not 5.
const mod = (value: number): number => ((value % CYCLE) + CYCLE) % CYCLE;

const distance = (at: number, to: number): number => mod(to - at - 1) + 1;

const toColorIndexes = (lines: string[]): number[] => {
    return [...lines.join('')].map(color => {
        const index = COLORS.indexOf(color);
        if (index === -1) {
            throw new Error(`Unknown color: ${color}`);
        }
        return index;
    });
};

export const part1 = (lines: string[]): number => {
    let at = 0;
    let total = 0;
    for (const to of toColorIndexes(lines)) {
        total += distance(at, to);
        at = to;
    }

    return total;
}

export const part2 = (lines: string[]): number => {
    const program = toColorIndexes(lines);
    const left = new Array<number>(CYCLE).fill(0);
    for (const color of program) {
        left[color]++;
    }

    let at = 0;
    let total = 0;
    for (let step = 0; step < program.length; step++) {
        for (let back = 0; back < CYCLE; back++) {
            const to = mod(at - back);
            if (left[to] > 0) {
                left[to]--;
                total += distance(at, to);
                at = to;
                break;
            }
        }
    }

    return total;
}
