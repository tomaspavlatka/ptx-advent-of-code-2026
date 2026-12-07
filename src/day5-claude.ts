/*
 * Both parts are a breadth-first search (BFS) over screen values, starting at 0.
 * Each button is a function value -> value, so the neighbours of a value are the
 * results of all buttons. The key observation: the state is only the displayed
 * value, not the button sequence, so a visited set turns infinite sequences into
 * a finite graph. Part 1 stops expanding at depth 3; BFS reaches every value first
 * at its minimum press count, so "visited within depth 3" equals "reachable in at
 * most 3 presses". Part 2 has no depth limit; the 4-digit cap bounds the graph to
 * at most 10^4 nodes (a press past 9999 is a self-loop, so it is skipped).
 *
 * Time O(V * B), space O(V), with V reachable values (<= 10^4 in part 2) and
 * B buttons.
 *
 * Alternative: enumerate all B^3 button sequences for part 1. Rejected because it
 * cannot extend to part 2, where sequences are unbounded.
 */
import { Queue } from "@src/shared/queue";

type Button = (value: number) => number;

const parseButton = (label: string): Button => {
    if (label === 'oct') {
        return v => +v.toString(8);
    }
    if (label === 'bksp') {
        return v => Math.floor(v / 10);
    }
    if (label.startsWith('*')) {
        const a = +label.slice(1);
        return v => v * a;
    }
    if (label.startsWith('/')) {
        const a = +label.slice(1);
        return v => Math.floor(v / a);
    }
    if (label.includes('->')) {
        const [from, to] = label.split('->');
        return v => +v.toString().split(from).join(to);
    }
    return v => v === 0 ? +label : +(v.toString() + label);
};

// "[9] [*9] [1->9]" -> ["9", "*9", "1->9"]
const parseButtons = (line: string): Button[] =>
    [...line.matchAll(/\[([^\]]+)\]/g)].map(m => parseButton(m[1]));

const reachable = (buttons: Button[], maxPresses: number, maxValue: number): Set<number> => {
    const seen = new Set<number>([0]);
    const queue = new Queue<[number, number]>();
    queue.enqueue([0, 0]);

    while (!queue.isEmpty()) {
        const [value, presses] = queue.dequeue()!;
        if (presses === maxPresses) {
            continue;
        }
        for (const press of buttons) {
            const next = press(value);
            if (next <= maxValue && !seen.has(next)) {
                seen.add(next);
                queue.enqueue([next, presses + 1]);
            }
        }
    }

    return seen;
};

const sum = (values: Set<number>): number => [...values].reduce((a, b) => a + b, 0);

export const part1 = (lines: string[]): number => {
    return sum(reachable(parseButtons(lines[0]), 3, Infinity));
}

export const part2 = (lines: string[]): number => {
    return sum(reachable(parseButtons(lines[0]), Infinity, 9999));
}
