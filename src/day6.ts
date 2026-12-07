import { Coordinates, toCoordinates, toStringCoord } from "./shared/maze";

type Node = {
    coord: string, 
    depth: number;
}

const toGrid = (lines: string[] ): Map<string, string[]> => {
    const grid: Map<string, string[]> = new Map(); 
    lines.map(l => {
        const [base, str] = l.split('-');
        const nodes = str.split(',');

        const br = grid.get(base) ?? []; 
        br.push(...nodes)
        grid.set(base, br);

        nodes.forEach(n => {
            const cr = grid.get(n) ?? [];
            cr.push(base);

            grid.set(n, cr);
        })
    });

    return grid;
}

const bfs = (grid: Map<string, string[]>, start: string, end: string): number => {
    const visited = new Set<string>();
    visited.add(start);

    const queue: Node[] = [];
    grid.get(start)!.forEach(n => {
        queue.push({
            coord: n,
            depth: 1
        })
    });

    while (queue.length > 0) {
        const node = queue.shift()!;
        if (visited.has(node.coord)) {
            continue;
        }

        if (node.coord == end) {
            return node.depth;
        }

        visited.add(node.coord);

        grid.get(node.coord)!.forEach(n => {
            queue.push({
                coord: n,
                depth: node.depth + 1
            })
        });
    }

    return -1;
}

export const part1 = (lines: string[]): number => {

    const grid = toGrid(lines);

    const corners = [...grid.entries()].filter(([_, nodes]) => nodes.length == 2).map(([k, _]) => k);
    const insides = [...grid.entries()].filter(([_, nodes]) => nodes.length != 2).map(([k, _]) => k);

    return +insides.map(i => ({
        i, 
        nodes: corners.map(c => bfs(grid, i, c)).reduce((c, a) => c.add(a), new Set<number>())
    })).filter(o => o.nodes.size == 1).map(i => i.i)[0];
    
}

type TypedNode = {
    letter: string, 
    coordinate: string,
    parent?: TypedNode
}


export const part2 = (lines: string[], sample: boolean): string => {
    let lookup: string = sample ? '7' : '2026'
    const init = new Map<string, string>();
    if (sample) {
        init.set('1', 'r11-c20');
        init.set('2', 'r10-c22');
        init.set('3', 'r12-c20');
    } else {
        init.set('1', 'r47-c30');
        init.set('2', 'r29-c59');
        init.set('3', 'r56-c35');
    }

    const grid = toGrid(lines);

    const corners = [...grid.entries()].filter(([_, nodes]) => nodes.length == 2);
    const layout: Map<string, string> = new Map();

    const start = corners.shift()!;
    layout.set(start[0], toStringCoord(0, 0));
    layout.set(start[1][0], toStringCoord(0, 1));
    layout.set(start[1][1], toStringCoord(1, 0));

    const base: TypedNode = {
        letter: start[0],
        coordinate: toStringCoord(0, 0)
    }

    const queue: TypedNode[] = [];
    queue.push({
        letter: start[1][0],
        coordinate: toStringCoord(0, 1), 
        parent: base
    })

    queue.push({
        letter: start[1][1],
        coordinate: toStringCoord(1, 0), 
        parent: base
    })

    while (queue.length > 0) {
        const node = queue.shift()!;
        const n1 = grid.get(node.letter)!;
        n1.forEach(n => {
            if (layout.has(n)) {
                return;
            }

            const nr = grid.get(n)!.filter(n => layout.has(n)).map(n => layout.get(n)!);

            if (nr?.length == 1) {
                const ncrd = toCoordinates(node.coordinate);
                const pcrd = toCoordinates(node.parent?.coordinate!);

                const crd = ncrd.row == pcrd.row ?
                    toStringCoord(ncrd.row, ncrd.col+1) :
                    toStringCoord(ncrd.row + 1, ncrd.col);
                
                queue.push({
                    letter: n,
                    coordinate: crd,
                    parent: node
                });

                layout.set(n, crd);
            } else if (nr?.length == 2) {
                const ncrd = toCoordinates(nr[0]);
                const pcrd = toCoordinates(nr[1]);

                const mpos = [...layout.values()];
                const crd = [toStringCoord(ncrd.row, pcrd.col), toStringCoord(pcrd.row, ncrd.col)].filter(c => mpos.indexOf(c) == -1)[0];

                queue.push({
                    letter: n,
                    coordinate: crd,
                    parent: node
                });

                layout.set(n, crd);
            }
        })
    }

    const df12 = ofst(layout.get('1')!, layout.get('2')!);
    const df13 = ofst(layout.get('1')!, layout.get('3')!);

    const edf12 = ofst(init.get('1')!, init.get('2')!);
    const edf13 = ofst(init.get('1')!, init.get('3')!);

    const rule =rules.filter(rule => {
        const c12 = rule(df12);
        const c13 = rule(df13);

        return c12.row == edf12.row && c12.col == edf12.col && c13.row == edf13.row && c13.col == edf13.col;
    });

    console.log('rule', rule);

    const w = ofst(layout.get('1')!, layout.get(lookup)!);
    const wr = rule[0](w);
    
    const p1 = toCoordinates(init.get('1')!);
    const result = {row: p1.row - wr.row, col: p1.col - wr.col};

    return '' + result.row + ',' + result.col;
}

type Offset = {
    row: number,
    col: number
}


const rules: ((o: Offset) => Offset)[] = [
    o => ({row: o.col, col: o.row}),
    o => ({row: o.col * -1, col: o.row * -1}),
    o => ({row: o.col * -1, col: o.row}),
    o => ({row: o.col, col: o.row * -1}),

    o => ({row: o.row, col: o.col}),
    o => ({row: o.row * -1, col: o.col * -1}),
    o => ({row: o.row * -1, col: o.col}),
    o => ({row: o.row, col: o.col * -1}),
];


const ofst = (r: string, c: string): Offset => {
    const rc = toCoordinates(r);
    const cc = toCoordinates(c);

    return {row: rc.row - cc.row, col: rc.col - cc.col}
}


