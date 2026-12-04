import { getMaze, getSymbols, toCoordinates, toStringCoord, Coordinates } from "@src/shared/maze";

/*
 * Both parts count squares from pairs of trees. Each ordered pair (a, b) is a candidate edge
 * with vector v = b - a. Rotating v by 90 degrees gives w, and the square is a, b, b + w, a + w.
 * The pair counts if the other two corners are trees (a hash set lookup).
 * Observation: one square has 4 edges, and walking it in one direction gives 4 edge vectors that
 * are 90-degree rotations of each other. Exactly one of them points right-and-not-up
 * (col > 0, row >= 0). Keeping only pairs with that vector counts each square once, so no
 * division by 4 and no seen-set. Part 1 is the same loop with the extra rule "row === 0"
 * (an axis-aligned edge).
 * Time: O(T^2) for T trees (1387 in the real input, about 1.9M pairs). Space: O(T).
 * Rejected: for each tree, loop over every size (part 1) or every vector in the grid (part 2).
 * That is O(T * W^2) = 1387 * 141^2, about 28M checks for part 2, versus 1.9M pairs.
 */

// Grid rows grow downward, so in (row, col) a 90-degree turn of (dr, dc) is (dc, -dr).
const rotate = (v: Coordinates): Coordinates => ({ row: v.col, col: -v.row });

const countSquares = (lines: string[], axisAlignedOnly: boolean): number => {
    const trees = getSymbols(getMaze(lines), '#');
    const points = [...trees].map(toCoordinates);
    const isTree = (row: number, col: number): boolean => trees.has(toStringCoord(row, col));

    let squares = 0;
    for (const a of points) {
        for (const b of points) {
            const v = { row: b.row - a.row, col: b.col - a.col };
            if (v.col <= 0 || v.row < 0 || (axisAlignedOnly && v.row !== 0)) {
                continue;
            }

            const w = rotate(v);
            if (isTree(b.row + w.row, b.col + w.col) && isTree(a.row + w.row, a.col + w.col)) {
                squares++;
            }
        }
    }

    return squares;
};

export const part1 = (lines: string[]): number => {
    return countSquares(lines, true);
}

export const part2 = (lines: string[]): number => {
    return countSquares(lines, false);
}
