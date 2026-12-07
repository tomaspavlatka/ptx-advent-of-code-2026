/*
 * Both parts first rebuild the grid as a 2D array of light IDs (graph embedding / grid
 * reconstruction from an adjacency list).
 *
 * Observation: degree tells position. Corners have 2 neighbours, edge lights 3, inner lights 4.
 * Start at any corner and walk the first row along lights with degree <= 3 until the next corner.
 * After that, each light in row r has exactly one neighbour that is not placed yet: the light
 * below it. So row r + 1 follows from row r with no search at all.
 *
 * Part 1: the grid is n x n with n odd, so the answer is grid[(n - 1) / 2][(n - 1) / 2].
 * Part 2: the layout is correct up to one of the 8 symmetries of a square (dihedral group D4).
 * Try each symmetry on the offsets 1->2 and 1->3, keep the one that matches the given offsets,
 * then map the offset 1->target and add it to the given position of light 1.
 *
 * Time O(V + E), space O(V), where V is the number of lights.
 *
 * Alternative: for part 1, one BFS from each corner and pick the light with equal distance to
 * all 4. Rejected because it does not give positions, which part 2 needs anyway.
 */

type Position = [number, number];

const parse = (lines: string[]): Map<number, number[]> => {
    const graph = new Map<number, number[]>();
    const link = (a: number, b: number) => {
        graph.set(a, [...(graph.get(a) ?? []), b]);
    };

    for (const line of lines) {
        const [id, rest] = line.split('-');
        for (const other of rest.split(',')) {
            link(+id, +other);
            link(+other, +id);
        }
    }

    return graph;
};

const layout = (graph: Map<number, number[]>): number[][] => {
    const degree = (id: number) => graph.get(id)!.length;
    const placed = new Set<number>();

    const corner = [...graph.keys()].find(id => degree(id) === 2)!;
    const firstRow = [corner];
    placed.add(corner);

    let current = graph.get(corner)![0];
    while (true) {
        firstRow.push(current);
        placed.add(current);
        if (degree(current) === 2) {
            break;
        }
        current = graph.get(current)!.find(id => !placed.has(id) && degree(id) <= 3)!;
    }

    const grid = [firstRow];
    while (grid.length < firstRow.length) {
        const row = grid[grid.length - 1].map(id => graph.get(id)!.find(next => !placed.has(next))!);
        row.forEach(id => placed.add(id));
        grid.push(row);
    }

    return grid;
};

const SYMMETRIES: ((p: Position) => Position)[] = [
    ([r, c]) => [r, c],
    ([r, c]) => [-r, c],
    ([r, c]) => [r, -c],
    ([r, c]) => [-r, -c],
    ([r, c]) => [c, r],
    ([r, c]) => [-c, r],
    ([r, c]) => [c, -r],
    ([r, c]) => [-c, -r],
];

const minus = (a: Position, b: Position): Position => [a[0] - b[0], a[1] - b[1]];
const same = (a: Position, b: Position): boolean => a[0] === b[0] && a[1] === b[1];

export const part1 = (lines: string[]): number => {
    const grid = layout(parse(lines));
    const middle = (grid.length - 1) / 2;

    return grid[middle][middle];
};

export const REAL_ANCHORS: Record<1 | 2 | 3, Position> = { 1: [47, 30], 2: [29, 59], 3: [56, 35] };

export const part2 = (
    lines: string[],
    anchors: Record<1 | 2 | 3, Position> = REAL_ANCHORS,
    target = 2026,
): string => {
    const grid = layout(parse(lines));

    const position = new Map<number, Position>();
    grid.forEach((row, r) => row.forEach((id, c) => position.set(id, [r, c])));

    const offset = (id: number) => minus(position.get(id)!, position.get(1)!);
    const transform = SYMMETRIES.find(t =>
        same(t(offset(2)), minus(anchors[2], anchors[1])) &&
        same(t(offset(3)), minus(anchors[3], anchors[1])),
    )!;

    const [dx, dy] = transform(offset(target));
    return `${anchors[1][0] + dx},${anchors[1][1] + dy}`;
};
