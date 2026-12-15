/*
 * Part 1: hierarchical shortest paths with port (boundary) compression.
 * The full map has 19^10 cells per side, so it cannot be built. A block is a room type
 * deployed at some recursion level. Seen from outside, a block is only its "ports" (the
 * doors on its border) and the shortest distances between them inside the block.
 * - Level 0: a mundane room. BFS inside the room gives the distances between its 4 doors.
 * - Level k: a template of level k-1 blocks. Join the sub-block ports to a graph (the
 *   distance matrix inside a sub-block, cost 1 between aligned doors of neighbours),
 *   then run Dijkstra from each outer port to get the matrix of the new block.
 * Memoize per (room, level). The answer is the shortest left port -> right port of
 * room T at level expansions + 1.
 *
 * Observation: a port that reaches no other port of its block can never be on a path
 * that crosses the block, so we drop it. Many doors of the mundane rooms are dead ends,
 * so the number of ports per block stays small at every level.
 *
 * Complexity: R room types, L levels, n^2 sub-blocks per template, P ports per block:
 * O(R * L * P * n^2 P^2 log(n^2 P)) time, O(R * L * P^2) memory for the memo.
 *
 * Alternative: keep every border door of a block (4 * 19^k of them). This is exact
 * without the observation, but the matrices grow as 19^2k and do not fit for k = 9.
 *
 * Part 2: the last day has no second puzzle.
 */
import { PriorityQueue } from "./shared/priority-queue";
import { Queue } from "./shared/queue";

const EXPANSIONS = 8;

enum Side { Left, Right, Top, Bottom }

type Port = { side: Side, pos: number };
type Block = { size: number, ports: Port[], dist: number[][] };
type Room = { template: string[], mundane: string[] };

const parse = (lines: string[]): Map<string, Room> => {
    const rooms = new Map<string, Room>();
    let i = 0;
    while (i < lines.length) {
        const name = lines[i].match(/^Room "(.)":$/)?.[1];
        i++;
        if (name === undefined) {
            continue;
        }

        const readGrid = (): string[] => {
            while (lines[i] === '') i++;
            const grid: string[] = [];
            while (i < lines.length && lines[i] !== '') grid.push(lines[i++]);
            return grid;
        };
        const template = readGrid();
        const mundane = readGrid();
        rooms.set(name, { template, mundane });
    }

    return rooms;
};

// Keep only ports that reach at least one other port.
const prune = (size: number, ports: Port[], dist: number[][]): Block => {
    const keep = ports
        .map((_, i) => i)
        .filter(i => dist[i].some((d, j) => j !== i && d < Infinity));

    return {
        size,
        ports: keep.map(i => ports[i]),
        dist: keep.map(i => keep.map(j => dist[i][j])),
    };
};

const mundaneBlock = (grid: string[]): Block => {
    const n = grid.length;
    const mid = Math.floor(n / 2);
    const doors: [Side, number, number][] = [
        [Side.Left, mid, 0],
        [Side.Right, mid, n - 1],
        [Side.Top, 0, mid],
        [Side.Bottom, n - 1, mid],
    ];

    const bfs = (sr: number, sc: number): number[][] => {
        const dist = grid.map(row => [...row].map(() => Infinity));
        dist[sr][sc] = 0;
        const queue = new Queue<[number, number]>();
        queue.enqueue([sr, sc]);
        while (!queue.isEmpty()) {
            const [r, c] = queue.dequeue()!;
            for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const nr = r + dr;
                const nc = c + dc;
                if (grid[nr]?.[nc] === '.' && dist[nr][nc] === Infinity) {
                    dist[nr][nc] = dist[r][c] + 1;
                    queue.enqueue([nr, nc]);
                }
            }
        }
        return dist;
    };

    const dist = doors.map(([, r, c]) => {
        const d = bfs(r, c);
        return doors.map(([, tr, tc]) => d[tr][tc]);
    });

    return prune(1, doors.map(([side]) => ({ side, pos: 0 })), dist);
};

const composeBlock = (template: string[], blockOf: (name: string) => Block): Block => {
    const n = template.length;
    const subs = template.map(row => [...row].map(blockOf));
    const subSize = subs[0][0].size;

    // Node id of port i in cell (r, c) is offset[r][c] + i.
    const offset: number[][] = [];
    let count = 0;
    for (let r = 0; r < n; r++) {
        offset.push([]);
        for (let c = 0; c < n; c++) {
            offset[r].push(count);
            count += subs[r][c].ports.length;
        }
    }

    const edges: [number, number][][] = Array.from({ length: count }, () => []);
    const outer: Port[] = [];
    const outerNode: number[] = [];

    const portAt = (r: number, c: number, side: Side, pos: number): number | undefined => {
        const i = subs[r]?.[c]?.ports.findIndex(p => p.side === side && p.pos === pos) ?? -1;
        return i < 0 ? undefined : offset[r][c] + i;
    };

    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            const { ports, dist } = subs[r][c];
            ports.forEach((port, i) => {
                const node = offset[r][c] + i;
                dist[i].forEach((d, j) => {
                    if (j !== i && d < Infinity) edges[node].push([offset[r][c] + j, d]);
                });

                // A Right/Bottom port meets the Left/Top port at the same pos in the next cell.
                // A port on the template border becomes a port of the new block.
                const neighbour =
                    port.side === Side.Right ? portAt(r, c + 1, Side.Left, port.pos) :
                    port.side === Side.Left ? portAt(r, c - 1, Side.Right, port.pos) :
                    port.side === Side.Bottom ? portAt(r + 1, c, Side.Top, port.pos) :
                    portAt(r - 1, c, Side.Bottom, port.pos);
                if (neighbour !== undefined) {
                    edges[node].push([neighbour, 1]);
                }

                const onBorder =
                    (port.side === Side.Left && c === 0) ||
                    (port.side === Side.Right && c === n - 1) ||
                    (port.side === Side.Top && r === 0) ||
                    (port.side === Side.Bottom && r === n - 1);
                if (onBorder) {
                    const along = port.side === Side.Left || port.side === Side.Right ? r : c;
                    outer.push({ side: port.side, pos: along * subSize + port.pos });
                    outerNode.push(node);
                }
            });
        }
    }

    const dijkstra = (source: number): number[] => {
        const dist = new Array<number>(count).fill(Infinity);
        dist[source] = 0;
        const queue = new PriorityQueue<number>();
        queue.enqueue(source, 0);
        while (!queue.isEmpty()) {
            const node = queue.dequeue()!;
            for (const [next, cost] of edges[node]) {
                if (dist[node] + cost < dist[next]) {
                    dist[next] = dist[node] + cost;
                    queue.enqueue(next, dist[next]);
                }
            }
        }
        return dist;
    };

    const dist = outerNode.map(source => {
        const d = dijkstra(source);
        return outerNode.map(target => d[target]);
    });

    return prune(n * subSize, outer, dist);
};

export const shortestCrossing = (lines: string[], expansions: number): number => {
    const rooms = parse(lines);
    const memo = new Map<string, Block>();

    const block = (name: string, level: number): Block => {
        const key = `${name}:${level}`;
        const cached = memo.get(key);
        if (cached) {
            return cached;
        }

        const room = rooms.get(name)!;
        const result = level === 0
            ? mundaneBlock(room.mundane)
            : composeBlock(room.template, sub => block(sub, level - 1));
        memo.set(key, result);
        return result;
    };

    const top = block('T', expansions + 1);
    let best = Infinity;
    top.ports.forEach((from, i) => {
        top.ports.forEach((to, j) => {
            if (from.side === Side.Left && to.side === Side.Right) {
                best = Math.min(best, top.dist[i][j]);
            }
        });
    });

    return best;
};

export const part1 = (lines: string[]): number => {
    return shortestCrossing(lines, EXPANSIONS);
}

export const part2 = (lines: string[]): number => {
    return 0;
}
