import { maxHeaderSize } from "http";
import { Coordinates, getMaze, isSame, Maze, toCoordinates, toPicture, toStringCoord } from "./shared/maze";

const notConnectable = ['#', '/'];
const notPointing = [...notConnectable, '.'];
const moveOptions = ['F', 'J', 'L', '7', '|', '-'];

const priceToPrint = new Map<string, number>([
    ['|', 2],
    ['-', 3],
    ['F', 5],
    ['7', 7],
    ['L', 11],
    ['J', 13]
]);

const toPlace = (maze: Maze, row: number, col: number): string[] => {
    const current = toLetter(maze, row, col);
    if (current !== '.') {
        return [current];
    }

    const neighbors = [
        {row: row - 1, col: col},
        {row, col: col + 1},
        {row: row + 1, col: col},
        {row, col: col - 1},
    ].map(coord => ({
        coord: coord, 
        letter: toLetter(maze, coord.row, coord.col)
    }));

    if (neighbors[0].letter == '/' && neighbors[3].letter === '/') {
        return ['F'];
    }

    if (neighbors[0].letter == '/' && neighbors[1].letter === '/') {
        return ['7'];
    }

    if (neighbors[2].letter == '/' && neighbors[3].letter === '/') {
        return ['L'];
    }

    if (neighbors[2].letter == '/' && neighbors[1].letter === '/') {
        return ['J'];
    }

    return moveOptions.filter(opt => {
        const connect = toFriends(row, col, opt).map(coord => ({
            coord,
            letter: toLetter(maze, coord.row, coord.col)
        }));

        // 1. It can't connect #, / and ?
        let v1 = connect.some(c => !notConnectable.includes(c.letter));
        
        // 2. If pointing to different to ., the neighbor must point back to me
        let v2 = !connect
            .filter(c => c.letter != '.')
            .map(nb => pointsTo(nb.coord.row, nb.coord.col, nb.letter, row, col))
            .some(r => !r);

        let v3 = !(neighbors
            .filter(nb => {
                for (const con of connect) {
                    if (isSame(con.coord, nb.coord)) {
                        return false;
                    }
                }

                return true;
            })
            .filter(nb => !notPointing.includes(nb.letter))
            .map(nb => pointsTo(nb.coord.row, nb.coord.col, nb.letter, row, col))
            .filter(nb => nb)
            .length > 0);

        return v1 && v2 && v3;
    });
}

const pointsTo = (row: number, col: number, letter: string, toRow: number, toCol: number): boolean => {
    return toFriends(row, col, letter).some(fr => fr.row == toRow && fr.col == toCol);
}

const toFriends = (row: number, col: number, letter: string): Coordinates[] => {
    if (letter == 'F') {
        return [{row: row + 1, col}, {row, col: col + 1}]
    }

    if (letter == '7') {
        return [{row: row + 1, col}, {row, col: col - 1}]
    }

    if (letter == 'L') {
        return [{row: row - 1, col}, {row, col: col + 1}]
    }

    if (letter == 'J') {
        return [{row: row - 1, col}, {row, col: col - 1}]
    }

    if (letter == '-') {
        return [{row, col: col - 1}, {row, col: col + 1}]
    }

    if (letter == '|') {
        return [{row: row - 1, col}, {row: row + 1, col}]
    }

    return [];
}

const toLetter = (maze: Maze, row: number, col: number): string => {
    if (row < 0 || row >= maze.rows || col < 0 || col >= maze.cols) {
        return '/';
    }

    const coord = toStringCoord(row, col);
    return maze.grid.get(coord)!;
}

const addToMaze = (maze: Maze, row: number, col: number, letter: string) => {
    const coord = toStringCoord(row, col);
    const current = toLetter(maze, row, col);
    if (current == letter) {
        return;
    }

    maze.grid.set(coord, letter); 

    // Move to new position
    const newSymbol = maze.symbols.get(letter) ?? new Set<string>();
    newSymbol.add(coord)
    maze.symbols.set(letter, newSymbol);
    
    // remove from the old position
    const oldSymbol = maze.symbols.get(current) ?? new Set<string>();
    oldSymbol.delete(coord)
}

const completeMaze = (maze: Maze): string[] => {
    const changed: string[] = [];
    let done = false;
    while (!done) {
        let diffs = 0;
        for (let r = 0; r < maze.rows; r++) {
            for (let c = 0; c < maze.cols; c++) {
                const current = toLetter(maze, r, c);
                const correct = toPlace(maze, r, c);

                if (correct.length == 1 && current !== correct[0]) {
                    diffs++;
                    addToMaze(maze, r, c, correct[0]);
                    changed.push(toStringCoord(r, c));
                }
            }
        }

        done = diffs === 0;
    }

    return changed;
}


export const part1 = (lines: string[]): number => {
    const maze = getMaze(lines);
    completeMaze(maze);

    let price = 0;
    for (const [l, s] of  maze.symbols.entries()) {
        if (priceToPrint.has(l)) {
            const basePrice = priceToPrint.get(l)!;
            for (const c of s.values()) {
                const coord = toCoordinates(c);

                let factor = 1;
                if (coord.row > 0) {
                    factor += coord.row;
                }

                if (coord.col > 0) {
                    factor += 1000 * coord.col;
                }

                price += basePrice * factor;
            }
        }
    }


    return price;
}

export const part2 = (lines: string[]): number => {
    const maze = getMaze(lines);
    completeMaze(maze);

    const finalMaze = backtrack(maze);
    if (finalMaze === null) {
        return 0;
    }

    let price = 0;
    for (const [l, s] of finalMaze.symbols.entries()) {
        if (priceToPrint.has(l)) {
            const basePrice = priceToPrint.get(l)!;
            for (const c of s.values()) {
                const coord = toCoordinates(c);

                let factor = 1;
                if (coord.row > 0) {
                    factor += coord.row;
                }

                if (coord.col > 0) {
                    factor += 1000 * coord.col;
                }

                price += basePrice * factor;
            }
        }
    }


    return price;
}

const backtrack = (maze: Maze): Maze | null => {
    if (isValidMaze(maze)) {
        return maze;
    }

    const missingDot = [...maze.symbols.get('.')!.values()];
    if (missingDot.length === 0) {
        return null;
    }

    const opts = missingDot
        .map(coord => toCoordinates(coord))
        .map(coord => ({
            coord, options: toPlace(maze, coord.row, coord.col)
        }))
        .sort((a, b) => a.options.length - b.options.length)[0];


    for (const place of opts.options) {
        const testMaze = structuredClone(maze);
        addToMaze(testMaze, opts.coord.row, opts.coord.col, place)
        const changed = completeMaze(testMaze);

        const solve = isSolved(testMaze, opts.coord.row, opts.coord.col);
        if (hasDotsWithoutOptions(testMaze) || (hasDotTiles(testMaze) && !solve.dotTouched)) {
            continue;
        }

        if (hasDotTiles(testMaze)) {
            const cutNow = changed
                .map(coord => toCoordinates(coord))
                .map(coord => isSolved(testMaze, coord.row, coord.col))
                .filter(solve => !solve.dotTouched).length > 0;

            if (cutNow) {
                continue;
            }
        }

        const fMaze = backtrack(testMaze);
        if (fMaze !== null) {
            return fMaze;
        } 
    }

    return null;
}

const hasDotTiles = (maze: Maze): boolean => {
    return maze.symbols.has('.') && maze.symbols.get('.')!.size > 0;
}


type Node = {
    row: number, 
    col: number, 
    letter: string
}

const isSolved = (maze: Maze, startRow: number, startCol: number): {dotTouched: boolean, visited: number } => {
    const visited = new Set<string>();

    const queue: Node[] = [];
    let dotTouched = false;
    const startLetter = toLetter(maze, startRow, startCol);
    queue.push({row: startRow, col: startCol, letter: startLetter})

    while (queue.length > 0) {
        const node = queue.shift()!;
        const coord = toStringCoord(node.row, node.col)
        if (visited.has(coord)) {
            continue;
        }

        visited.add(coord);

        toFriends(node.row, node.col, node.letter)
            .filter(friend => !visited.has(toStringCoord(friend.row, friend.col)))
            .forEach(friend => {
                const letter = toLetter(maze, friend.row, friend.col);
                if (letter != '.') {
                    queue.push({row: friend.row, col: friend.col, letter});
                } else {
                    dotTouched = true;
                }
            });
    }

    return { dotTouched, visited: visited.size }

}

const isValidMaze = (maze: Maze): boolean => {
    const solve = isSolved(maze, 0, 0);
    const visitable = (maze.rows * maze.cols) - maze.symbols.get('#')!.size;

    return !hasDotTiles(maze) && !solve.dotTouched && solve.visited == visitable;
}

const hasDotsWithoutOptions = (maze: Maze): boolean => {
    if (!maze.symbols.has('.')) {
        return false;
    }

    return [...maze.symbols.get('.')!.values()]
        .map(coord => toCoordinates(coord))
        .map(coord => toPlace(maze, coord.row, coord.col))
        .filter(coord => coord.length === 0).length > 0;
}
