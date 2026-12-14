/*
 * Model: inner walls cut every region into compartments. Each compartment holds one robot
 * and one shelter, so robots never meet and the "no two robots on one tile" rule never fires.
 * A robot is a cell index in its compartment, and a move is a lookup next[direction][cell].
 *
 * Part 1: robots move one at a time, so the region cost is the sum of the per-robot shortest
 * paths. BFS from each shelter.
 *
 * Part 2: one instruction moves every robot, so the state is the tuple of all robot cells.
 * A* search over that product space. The heuristic is pattern-database style: for every
 * pair of compartments, a backward BFS from (shelter, shelter) over the pair's product space
 * gives the exact broadcast distance for those two robots alone. h(state) is the max over
 * all pairs. A plan for all robots is also a plan for any two of them, so h is admissible,
 * and a max of exact distances is consistent, so the first time A* pops the goal, it is optimal.
 *
 * Observation: robots fall out of step only when walls block some of them, so pairs capture
 * most of the conflict. On the 12-compartment region, h(start) = 17 against a true 24, and
 * A* expands about 1,100 states.
 *
 * Time: part 1 O(R*C). Part 2 O(sum of n_i*n_j) for the pair tables plus E expansions at
 * O(k^2) each (k robots, n_i cells per compartment). E is exponential in the worst case,
 * but the largest region in the input needs fewer than 7,000.
 * Space: O(sum of n_i*n_j + E*k).
 *
 * Alternative: plain BFS over the product space. Rejected: the 12-compartment region
 * (17 cells each) has more than 36M reachable states before depth 24, which is above
 * the size limit of a JS Set (2^24 entries).
 */
import { get, position, rowMajor, toBoard } from "./shared/board";
import { PriorityQueue } from "./shared/priority-queue";
import { Queue } from "./shared/queue";

const MAPPING = ['#', '.', '@', 'S'];
const WALL = 0;
const ROBOT = 2;
const SHELTER = 3;
// up, right, down, left
const DELTAS = [[-1, 0], [0, 1], [1, 0], [0, -1]];

interface Compartment {
    size: number;
    next: number[][];
    prev: number[][][];
    robot: number;
    shelter: number;
}

interface SearchNode {
    state: number[];
    steps: number;
}

const toRegions = (lines: string[]): string[][] => {
    const regions: string[][] = [[]];
    for (const line of lines) {
        if (line === '') {
            regions.push([]);
        } else {
            regions[regions.length - 1].push(line);
        }
    }

    return regions.filter(region => region.length > 0);
}

const toCompartments = (region: string[]): Compartment[] => {
    const board = toBoard(region, MAPPING);
    const isOpen = (row: number, col: number) => get(board, row, col) > WALL;

    return position(board, ROBOT).map(([robotRow, robotCol]) => {
        // flood fill: local index of each cell, keyed by its row-major board index
        const local = new Map<number, number>();
        const cells: number[][] = [];
        const queue = new Queue<number[]>();
        local.set(rowMajor(robotRow, robotCol, board.cols), 0);
        cells.push([robotRow, robotCol]);
        queue.enqueue([robotRow, robotCol]);
        while (!queue.isEmpty()) {
            const [row, col] = queue.dequeue()!;
            for (const [dr, dc] of DELTAS) {
                const key = rowMajor(row + dr, col + dc, board.cols);
                if (isOpen(row + dr, col + dc) && !local.has(key)) {
                    local.set(key, cells.length);
                    cells.push([row + dr, col + dc]);
                    queue.enqueue([row + dr, col + dc]);
                }
            }
        }

        const next = DELTAS.map(([dr, dc]) => cells.map(([row, col], cell) =>
            isOpen(row + dr, col + dc) ? local.get(rowMajor(row + dr, col + dc, board.cols))! : cell));
        const prev = next.map(moves => {
            const sources: number[][] = cells.map(() => []);
            moves.forEach((to, from) => sources[to].push(from));
            return sources;
        });

        const robots = cells.filter(([row, col]) => get(board, row, col) === ROBOT).length;
        const shelters = cells.flatMap(([row, col], cell) => get(board, row, col) === SHELTER ? [cell] : []);
        if (robots !== 1 || shelters.length !== 1) {
            throw new Error(`Expected one robot and one shelter per compartment, got ${robots} and ${shelters.length}`);
        }

        return { size: cells.length, next, prev, robot: 0, shelter: shelters[0] };
    });
}

// distance[cell] = fewest moves from cell to the shelter, -1 if the shelter is unreachable
const singleDistances = (c: Compartment): Int32Array => {
    const distance = new Int32Array(c.size).fill(-1);
    const queue = new Queue<number>();
    distance[c.shelter] = 0;
    queue.enqueue(c.shelter);
    while (!queue.isEmpty()) {
        const cell = queue.dequeue()!;
        for (const sources of c.prev) {
            for (const from of sources[cell]) {
                if (distance[from] === -1) {
                    distance[from] = distance[cell] + 1;
                    queue.enqueue(from);
                }
            }
        }
    }

    return distance;
}

// distance[cellA * b.size + cellB] = fewest broadcasts that put both robots in their shelters
const pairDistances = (a: Compartment, b: Compartment): Int32Array => {
    const distance = new Int32Array(a.size * b.size).fill(-1);
    const queue = new Queue<number>();
    const goal = a.shelter * b.size + b.shelter;
    distance[goal] = 0;
    queue.enqueue(goal);
    while (!queue.isEmpty()) {
        const state = queue.dequeue()!;
        const cellA = Math.floor(state / b.size);
        const cellB = state % b.size;
        for (let d = 0; d < DELTAS.length; d++) {
            for (const fromA of a.prev[d][cellA]) {
                for (const fromB of b.prev[d][cellB]) {
                    const from = fromA * b.size + fromB;
                    if (distance[from] === -1) {
                        distance[from] = distance[state] + 1;
                        queue.enqueue(from);
                    }
                }
            }
        }
    }

    return distance;
}

const broadcastDistance = (compartments: Compartment[]): number => {
    if (compartments.reduce((product, c) => product * c.size, 1) > Number.MAX_SAFE_INTEGER) {
        throw new Error('State space too large to encode as a number');
    }

    const singles = compartments.map(singleDistances);
    const pairs: { i: number, j: number, distance: Int32Array }[] = [];
    for (let i = 0; i < compartments.length; i++) {
        for (let j = i + 1; j < compartments.length; j++) {
            pairs.push({ i, j, distance: pairDistances(compartments[i], compartments[j]) });
        }
    }

    const heuristic = (state: number[]): number => {
        const bounds = [
            ...singles.map((distance, i) => distance[state[i]]),
            ...pairs.map(({ i, j, distance }) => distance[state[i] * compartments[j].size + state[j]]),
        ];
        return bounds.includes(-1) ? Infinity : Math.max(...bounds);
    }
    // mixed-radix number: digit i is the cell of robot i
    const encode = (state: number[]): number =>
        state.reduce((key, cell, i) => key * compartments[i].size + cell, 0);

    const start = compartments.map(c => c.robot);
    const steps = new Map<number, number>([[encode(start), 0]]);
    const queue = new PriorityQueue<SearchNode>();
    queue.enqueue({ state: start, steps: 0 }, heuristic(start));
    while (!queue.isEmpty()) {
        const node = queue.dequeue()!;
        if (node.state.every((cell, i) => cell === compartments[i].shelter)) {
            return node.steps;
        }
        if (node.steps > steps.get(encode(node.state))!) {
            continue;
        }

        for (let d = 0; d < DELTAS.length; d++) {
            const state = node.state.map((cell, i) => compartments[i].next[d][cell]);
            const key = encode(state);
            const estimate = heuristic(state);
            if (estimate === Infinity || (steps.get(key) ?? Infinity) <= node.steps + 1) {
                continue;
            }

            steps.set(key, node.steps + 1);
            queue.enqueue({ state, steps: node.steps + 1 }, node.steps + 1 + estimate);
        }
    }

    throw new Error('No broadcast sequence puts every robot in a shelter');
}

export const part1 = (lines: string[]): number => {
    return toRegions(lines)
        .map(region => toCompartments(region)
            .reduce((sum, c) => sum + singleDistances(c)[c.robot], 0))
        .reduce((product, cost) => product * cost, 1);
}

export const part2 = (lines: string[]): number => {
    return toRegions(lines)
        .map(region => broadcastDistance(toCompartments(region)))
        .reduce((product, cost) => product * cost, 1);
}
