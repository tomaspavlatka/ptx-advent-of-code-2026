/*
 * Model: the unknowns are the edges between adjacent tiles, not the tiles. Each edge is
 * UNKNOWN, ON or OFF. Every open tile (not '#') must have exactly two ON edges. A tile's
 * shape is known once two of its edges are ON.
 *
 * Part 1: constraint propagation (a worklist, as in AC-3) with one local rule per tile:
 * with two ON edges, the rest are OFF; if exactly two edges can still be ON, both are ON.
 *
 * Part 2: the board is a Hamiltonian cycle puzzle (the same family as Slitherlink/Masyu).
 * Propagation plus the "no premature loop" rule: each path segment stores its far end, so
 * when the two ends of one segment become neighbours, the edge between them must be OFF
 * unless it closes the loop over every tile. When propagation stalls, backtrack: pick the
 * tile with the fewest UNKNOWN edges, try one edge ON, then OFF.
 *
 * Observation: think in edges, not tiles. An edge is shared by two tiles, so one decision
 * updates both, and the far-end trick makes the loop rule O(1) per new edge, without a
 * flood fill. Branching on one edge (ON or OFF) has only two cases, not six shapes.
 *
 * Time: propagation is O(R*C) per pass, so each search node costs O(R*C).
 * Space: O(R*C) per search level, because each branch works on a copy of the state.
 *
 * Alternative: plain DFS that walks the loop tile by tile. Rejected: without
 * propagation it explores far too many dead branches on a 140x140 board.
 */

const UNKNOWN = -1;
const OFF = 0;
const ON = 1;

const DR = [-1, 0, 1, 0];
const DC = [0, 1, 0, -1];

// Bit d is set when the tile connects in direction d (0 = N, 1 = E, 2 = S, 3 = W).
const SHAPE_BITS: Record<string, number> = { '|': 0b0101, '-': 0b1010, 'F': 0b0110, '7': 0b1100, 'L': 0b0011, 'J': 0b1001 };
const COST: Record<string, number> = { '|': 2, '-': 3, 'F': 5, '7': 7, 'L': 11, 'J': 13 };
const BITS_TO_SHAPE = new Map(Object.entries(SHAPE_BITS).map(([shape, bits]) => [bits, shape]));

interface Board {
    rows: number;
    cols: number;
    open: boolean[];
    openCount: number;
}

interface State {
    edges: Int8Array;
    // For a tile at the end of a path segment: the tile at the other end.
    ends: Int32Array;
    onCount: number;
}

const parse = (lines: string[]): Board => {
    const rows = lines.length;
    const cols = lines[0].length;
    const open = lines.flatMap(line => [...line].map(ch => ch !== '#'));
    return { rows, cols, open, openCount: open.filter(Boolean).length };
}

const neighbour = (b: Board, cell: number, d: number): number => {
    const r = Math.floor(cell / b.cols) + DR[d];
    const c = (cell % b.cols) + DC[d];
    return r < 0 || r >= b.rows || c < 0 || c >= b.cols ? -1 : r * b.cols + c;
}

// Each tile owns its E edge (id 2*cell) and its S edge (id 2*cell + 1).
const edgeId = (b: Board, cell: number, d: number): number => {
    const n = neighbour(b, cell, d);
    if (n < 0) {
        return -1;
    }
    return d === 1 || d === 2 ? 2 * cell + (d === 2 ? 1 : 0) : 2 * n + (d === 0 ? 1 : 0);
}

const edgeCells = (b: Board, e: number): [number, number] => {
    const cell = e >> 1;
    return [cell, cell + ((e & 1) === 1 ? b.cols : 1)];
}

class Solver {
    private queue: number[] = [];

    constructor(private b: Board, private loopRule: boolean) {}

    initial(lines: string[]): State | null {
        const n = this.b.rows * this.b.cols;
        const s: State = {
            edges: new Int8Array(2 * n).fill(UNKNOWN),
            ends: Int32Array.from({ length: n }, (_, i) => i),
            onCount: 0,
        };
        for (let cell = 0; cell < n; cell++) {
            const ch = lines[Math.floor(cell / this.b.cols)][cell % this.b.cols];
            if (ch === '.') {
                continue;
            }
            const bits = SHAPE_BITS[ch] ?? 0;
            for (let d = 0; d < 4; d++) {
                const e = edgeId(this.b, cell, d);
                if (e >= 0 && !this.set(s, e, (bits >> d) & 1)) {
                    return null;
                }
            }
        }
        for (let cell = 0; cell < n; cell++) {
            this.queue.push(cell);
        }
        return this.propagate(s) ? s : null;
    }

    set(s: State, e: number, value: number): boolean {
        if (s.edges[e] !== UNKNOWN) {
            return s.edges[e] === value;
        }
        s.edges[e] = value;
        const [a, c] = edgeCells(this.b, e);
        this.queue.push(a, c);
        if (value === OFF || !this.loopRule) {
            return true;
        }

        s.onCount++;
        const endA = s.ends[a];
        const endC = s.ends[c];
        if (endA === c) {
            // This edge closes a loop: valid only as the final edge of the full circuit.
            return s.onCount === this.b.openCount;
        }
        s.ends[endA] = endC;
        s.ends[endC] = endA;
        if (s.onCount === this.b.openCount - 1) {
            return true;
        }
        for (let d = 0; d < 4; d++) {
            if (neighbour(this.b, endA, d) === endC) {
                // ON here means the segment is just the edge we set (two tiles).
                const closing = edgeId(this.b, endA, d);
                return s.edges[closing] === ON || this.set(s, closing, OFF);
            }
        }
        return true;
    }

    propagate(s: State): boolean {
        while (this.queue.length > 0) {
            const cell = this.queue.pop()!;
            if (!this.b.open[cell]) {
                continue;
            }
            let on = 0;
            const unknown: number[] = [];
            for (let d = 0; d < 4; d++) {
                const e = edgeId(this.b, cell, d);
                if (e < 0) {
                    continue;
                }
                if (s.edges[e] === ON) {
                    on++;
                } else if (s.edges[e] === UNKNOWN) {
                    unknown.push(e);
                }
            }
            if (on > 2 || on + unknown.length < 2) {
                this.queue = [];
                return false;
            }
            if (unknown.length === 0) {
                continue;
            }
            const value = on === 2 ? OFF : on + unknown.length === 2 ? ON : UNKNOWN;
            if (value !== UNKNOWN && !unknown.every(e => this.set(s, e, value))) {
                this.queue = [];
                return false;
            }
        }
        return true;
    }

    search(s: State): State | null {
        const e = this.branchEdge(s);
        if (e < 0) {
            return s;
        }
        for (const value of [ON, OFF]) {
            const next: State = { edges: s.edges.slice(), ends: s.ends.slice(), onCount: s.onCount };
            if (this.set(next, e, value) && this.propagate(next)) {
                const solved = this.search(next);
                if (solved) {
                    return solved;
                }
            } else {
                this.queue = [];
            }
        }
        return null;
    }

    // An UNKNOWN edge of the open tile with the fewest UNKNOWN edges, or -1 when none is left.
    private branchEdge(s: State): number {
        let best = -1;
        let bestCount = 5;
        for (let cell = 0; cell < this.b.open.length; cell++) {
            if (!this.b.open[cell]) {
                continue;
            }
            const unknown = [0, 1, 2, 3].map(d => edgeId(this.b, cell, d)).filter(e => e >= 0 && s.edges[e] === UNKNOWN);
            if (unknown.length > 0 && unknown.length < bestCount) {
                best = unknown[0];
                bestCount = unknown.length;
            }
        }
        return best;
    }
}

const printTime = (b: Board, s: State): number => {
    let total = 0;
    for (let cell = 0; cell < b.open.length; cell++) {
        let bits = 0;
        for (let d = 0; d < 4; d++) {
            const e = edgeId(b, cell, d);
            if (e >= 0 && s.edges[e] === ON) {
                bits |= 1 << d;
            }
        }
        const shape = BITS_TO_SHAPE.get(bits);
        if (shape) {
            const row = Math.floor(cell / b.cols);
            const col = cell % b.cols;
            total += COST[shape] * (1 + row + 1000 * col);
        }
    }
    return total;
}

export const part1 = (lines: string[]): number => {
    const board = parse(lines);
    const state = new Solver(board, false).initial(lines);
    if (!state) {
        throw new Error('board is inconsistent');
    }
    return printTime(board, state);
}

export const part2 = (lines: string[]): number => {
    const board = parse(lines);
    const solver = new Solver(board, true);
    const start = solver.initial(lines);
    const solved = start && solver.search(start);
    if (!solved) {
        throw new Error('no single loop found');
    }
    return printTime(board, solved);
}
