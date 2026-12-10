import { Board, position, rowMajor, toBoard, get, neighborPositions } from "./shared/board";
import { Queue } from "./shared/queue";

const LETTERS = ['@', 'S', '.', '#'];

const toBoards = (lines: string[]): Board[] => {
    const boards: Board[] = [];

    let region: string[] = [];
    for (let l = 0; l < lines.length; l++) {
        if (lines[l] === '') {
            boards.push(toBoard(region, LETTERS));
            region = [];
        } else {
            region.push(lines[l]);
        }
    }
    boards.push(toBoard(region, LETTERS));

    return boards;
}

type DepthNode = {
    position: number[]
    depth: number
}

const shortestPath = (board: Board, position: number[]): number => {
    const queue = new Queue<DepthNode>()
    const visited = new Set<number>();
    const idx = rowMajor(position[1], position[0], board.cols);

    visited.add(idx)
    queue.enqueue({position, depth: 0});

    while (!queue.isEmpty()) {
        const node = queue.dequeue()!;
        visited.add(rowMajor(node.position[0], node.position[1], board.cols));

        const adjacent = neighborPositions(node.position[0], node.position[1], false)
            .filter(position => !visited.has(rowMajor(position[0], position[1], board.cols)))
            .filter(position => get(board, position[0], position[1]) !== LETTERS.indexOf('#')) // Filter out all the crystals
            ; // 

        for (const position of adjacent) {
            const symbol = get(board, position[0], position[1]);
            if (symbol === LETTERS.indexOf('.')) {
                queue.enqueue({position, depth: node.depth + 1});
            } else if (symbol === LETTERS.indexOf('S')) {
                return node.depth + 1;
            }
        }
    }

    return 0;
}
const solveBoard = (board: Board): number => {
    return position(board, LETTERS.indexOf('@'))
        .map(robot => shortestPath(board, robot))
        .reduce((a, b) => a + b, 0);
}

export const part1 = (lines: string[]): number => {
    const boards = toBoards(lines);
    return boards.map(board => solveBoard(board)).reduce((a, b) => a * b, 1);
}

export const part2 = (lines: string[]): number => {
    return 0;
}
