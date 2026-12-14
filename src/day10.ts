import { Board, position, rowMajor, toBoard, get, neighborPositions, rowCol } from "./shared/board";
import { Queue } from "./shared/queue";
import { PriorityQueue } from "./shared/priority-queue";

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
    const idx = rowMajor(position[0], position[1], board.cols);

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
            if (symbol === LETTERS.indexOf('.') || symbol === LETTERS.indexOf('@')) {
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
    return toBoards(lines)
        .map(board => solveBoard(board))
        .reduce((a, b) => a * b, 1);
}

type Direction = 'up' | 'left' | 'right' | 'down';

type DirectionNode = {
    direction: Direction
    depth: number, 
    robots: number[][]
}

const robotsPositions = (robots: number[][]): string => robots.map(robot => robot.join('-')).join('-')

const shortestPathCache = (board: Board, robot: number[], cache: Int16Array): number => {
    return cache[rowMajor(robot[0], robot[1], board.cols)];
}

const solveBoardInSync = (board: Board): number => {
    const robots = position(board, LETTERS.indexOf('@'));

    // calculate the paths for each step
    const shortestWays = new Int16Array(board.rows * board.cols);
    board.grid.forEach((v, idx) => {
        if (v !== LETTERS.indexOf('#')) {
            shortestWays[idx] = shortestPath(board, rowCol(idx, board.cols))
        }
    })

    const queue = new PriorityQueue<DirectionNode>()
    const visited = new Set<string>();
    visited.add(robotsPositions(robots));

    queue.enqueue({ direction: 'up', depth: 0, robots  }, 1);
    queue.enqueue({ direction: 'down', depth: 0, robots }, 1);
    queue.enqueue({ direction: 'left', depth: 0, robots }, 1);
    queue.enqueue({ direction: 'right', depth: 0, robots }, 1);

    while (!queue.isEmpty()) {
        const node = queue.dequeue()!;

        const next = nextRobots(board, node.robots, node.direction);
        const positionCode = robotsPositions(next);
        if (visited.has(positionCode)) {
            continue;
        }

        visited.add(positionCode);
        const tiles = next.map(position => get(board, position[0], position[1]));

        if (tiles.filter(tile => tile != LETTERS.indexOf('S')).length === 0) { // everyone is in the shelter
            return node.depth + 1;
        }

        (['up', 'down', 'left', 'right'] as Direction[])
            .map(direction => ({ direction, next: nextRobots(board, next, direction) }))
            .map(next => ({direction: next.direction, priority: next.next.map(robot => shortestPathCache(board, robot, shortestWays)).sort((a, b) => b - a)[0]}))
            .forEach(data => {
                queue.enqueue({ direction: data.direction, depth: node.depth + 1, robots: next  }, node.depth + data.priority);

            });

    }

    return 0;
}

const nextRobots = (board: Board, robots: number[][], direction: Direction): number[][] => {
    return robots
        .map(robot => ({current: robot, next: movePosition(robot, direction)}))
        .map(robot => ({
            current: robot.current, 
            next: robot.next, 
            tile: get(board, robot.next[0], robot.next[1])
        }))
        .map(robot => robot.tile === LETTERS.indexOf('#') ? robot.current : robot.next);
}

const movePosition = (position: number[], direction: Direction): number[] => {
    if (direction == 'up') {
        return [position[0] - 1, position[1]];
    }

    if (direction == 'right') {
        return [position[0], position[1] + 1];
    }

    if (direction == 'left') {
        return [position[0], position[1] - 1];
    }

    return [position[0] + 1, position[1]];
}

export const part2 = (lines: string[]): number => {
    return toBoards(lines)
        .map(board => solveBoardInSync(board))
        .reduce((a, b) => a * b, 1);
}
