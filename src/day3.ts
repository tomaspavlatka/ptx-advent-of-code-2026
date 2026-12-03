import { getMaze, toStringCoord } from "./shared/maze";

export const part1 = (lines: string[]): number => {
    const maze = getMaze(lines);
    const trees = maze.symbols.get('#')!

    let squares = 0;
    for (let c = 0; c < maze.cols; c++) {
        for (let r = 0; r < maze.rows; r++) {
            const tree = toStringCoord(r, c);
            if (trees.has(tree)) {
                for (let tc = c + 1; tc < maze.cols; tc++) {
                    const c_tree = toStringCoord(r, tc);
                    if (trees.has(c_tree)) {
                        const c_diff = tc - c;

                        const r_tree = toStringCoord(r + c_diff, c);
                        const s_tree = toStringCoord(r + c_diff, tc);
                        if (trees.has(r_tree) && trees.has(s_tree)) {
                            squares++;
                        }
                    }
                }
            }

        }
    }

    return squares;
}

export const part2 = (lines: string[]): number => {
    const maze = getMaze(lines);
    const trees = maze.symbols.get('#')!

    let squares = 0;
    for (let c = 0; c < maze.cols; c++) {
        for (let r = 0; r < maze.rows; r++) {
            const tree = toStringCoord(r, c);
            if (trees.has(tree)) {
                for (let tc = c + 1; tc < maze.cols; tc++) {
                    for (let tr = r; tr < maze.rows; tr++) {
                        const c_tree = toStringCoord(tr, tc);
                        if (trees.has(c_tree)) {
                            const c_diff = tc - c;
                            const r_diff = tr - r;

                            const r_tree = toStringCoord(r + c_diff, c - r_diff);
                            const s_tree = toStringCoord(tr + c_diff, tc - r_diff);

                            if (trees.has(r_tree) && trees.has(s_tree)) {
                                squares++;
                            }
                        }
                    }
                }
            }

        }
    }

    return squares;
}
