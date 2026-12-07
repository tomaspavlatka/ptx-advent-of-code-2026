import { count } from "node:console";

export const part1 = (lines: string[]): string => {

    const map = new Map<string, string>();
    lines.forEach(l => {
        const parts = l.split(' ');
        const loc = parts.shift()!;


        map.set(loc, parts.join(' ' ));
    });

    const res = toCoordinates(map, 'SHOVEL');

    return '' + res.row + ',' + res.col;
}

const toCoordinates = (grid: Map<string, string>, letter: string): {row: number, col: number} => {
    const st = grid.get(letter)!;
    if (st.indexOf('is at ') !== -1) {
        const coord = st.replace('is at ', '').split(',');
        return {row: +coord[0], col: +coord[1]};
    } 

    if (st.indexOf('is between ') !== -1) {
        const ltrs = st.replace('is between ', '').split(' and ').map(l => toCoordinates(grid, l));

        return {row: (ltrs[0].row + ltrs[1].row) / 2, col: (ltrs[0].col + ltrs[1].col) / 2}
    }

    if (st.indexOf('from ') !== -1) {
        const parts = st.split(' ');
        const [r, c] = parts[1].split(',').map(n => +n);

        const ltr = toCoordinates(grid, parts[parts.length-1]);

        return {row: ltr.row + r, col: ltr.col + c}
    }

    return {row: 0, col: 0};
}

export const part2 = (lines: string[]): string => {
    const map = new Map<string, string[]>();
    lines.forEach(l => {
        const parts = l.split(' ');
        const loc = parts.shift()!;

        map.set(loc, [...map.get(loc) ?? [], parts.join(' ')]);
    });

    const def = new Map([...map.entries() ].map(([k, v]) => ([k, v.map(v => toMath(map, v))])));

    const exprs = [...def.values()].filter(d => d.length > 1).map(d => {
        const base = d.shift()!;
        return d.map(d => countDiff(base, d))
    }).reduce((a, b) => { a.push(...b); return a;}, [] as Expr[]);


    let x = def.get('X')![0];
    for (;;) {
        x = {
            offset: x.offset,
            coeffs: new Map([...x.coeffs.entries()].filter(([_, v]) => v != 0))
        }

        if (x.coeffs.size === 0) {
            break;
        }

        const rpl = [...x.coeffs.keys()][0];
        const rple = exprs.filter(e => e.coeffs.has(rpl) && e.coeffs.get(rpl) != 0);

        const rplef = rple.shift()!;

        const mp = x.coeffs.get(rpl)! / rplef.coeffs.get(rpl)!;
        const expf = mpl(rplef, mp);

        x = countDiff(x, expf);

        for (let i = 0; i < exprs.length; i++) {
            const ep = exprs[i];
            if (ep.coeffs.has(rpl)) {
                const mp = ep.coeffs.get(rpl)! / rplef.coeffs.get(rpl)!;
                const mpp = mpl(rplef, mp);

                exprs[i] = countDiff(ep, mpp);
            }
        }
    }

    return '' + x.offset.row + ',' + x.offset.col;
}

const mpl = (r: Expr, mpl: number): Expr => {
    return {
        offset: {row: r.offset.row * mpl, col: r.offset.col * mpl},
        coeffs: new Map([...r.coeffs.entries()].map(([k, v]) => ([k, v * mpl])))
    }
}

const countDiff = (r: Expr, n: Expr): Expr => {
    const coeffs = new Map<string, number>();
    r.coeffs.forEach((v, k) => coeffs.set(k, v));
    n.coeffs.forEach((v, k) => coeffs.set(k, (coeffs.get(k) ?? 0) - v));

    return {
        offset: {
            row: r.offset.row - n.offset.row,
            col: r.offset.col - n.offset.col
        },
        coeffs
    }
}

type Expr = {
    offset: {row: number, col: number},
    coeffs: Map<string, number>
}

const toInstruction = (grid: Map<string, string[]>, ltr: string): string => {
    const instr = grid.get(ltr) ?? [];

    return instr.length > 0 ? instr[0] : '';
}

const toMath = (grid: Map<string, string[]>, instruction: string): Expr => {
    if (instruction.indexOf('is at ') !== -1) {
        const coord = instruction.replace('is at ', '').split(',');

        return {
            offset: {row: +coord[0], col: +coord[1]}, 
            coeffs: new Map<string, number>()
        };
    } 

    if (instruction.indexOf('from ') !== -1) {
        const parts = instruction.split(' ');
        const [r, c] = parts[1].split(',').map(n => +n);

        const ltr = parts[parts.length-1];
        const instr = toInstruction(grid, ltr);

        if (instr === '') {
            const coeffs = new Map<string, number>();
            coeffs.set(ltr, 1);

            return {
                offset: {row: r, col: c},
                coeffs
            };
        } else {
            const expr = toMath(grid, instr);

            return {
                offset: {row: expr.offset.row + r, col: expr.offset.col + c},
                coeffs: expr.coeffs
            };
        }
    }

    if (instruction.indexOf('is between ') !== -1) {
        const ltrs = instruction
            .replace('is between ', '')
            .split(' and ')
            .map(l => ({l, i: toInstruction(grid, l)}))
            .map(l => {
                if (l.i !== '') {
                    return toMath(grid, l.i);
                } else {
                    const coeffs = new Map<string, number>();
                    coeffs.set(l.l, 1);

                    return {
                        offset: {row: 0, col: 0},
                        coeffs
                    };
                }
            });


        const coeffs = new Map<string, number>();
        ltrs.forEach(l => {
            l.coeffs.forEach((v, k) => {
                coeffs.set(k, (coeffs.get(k) ?? 0) + v);
            })
        });

        const fcoeffs = new Map<string, number>();
        coeffs.forEach((v, k) => {
            fcoeffs.set(k, v / 2);
        });
        return {
            offset: {row: (ltrs[0].offset.row + ltrs[1].offset.row) / 2, col: (ltrs[0].offset.col + ltrs[1].offset.col) / 2},
            coeffs: fcoeffs
        };
    }


    return {
        offset: {row: 0, col: 0},
        coeffs: new Map<string, number>()
    };
}
