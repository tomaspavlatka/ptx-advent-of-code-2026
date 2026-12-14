import { doesNotMatch } from "node:assert";
import { Board, get, neighborPositions, OUTSIDE, rowMajor, toBoard } from "./shared/board";
import { PriorityQueue } from "./shared/priority-queue";
import { Queue } from "./shared/queue";

const LETTERS = ['T', 't', '2', '9', '#', '.']
const PATH = 5;

type Out = {
    row: number, 
    col: number, 
    distance: number
}

type Door = {
    row: number, 
    col: number, 
    outs: Out[]
}

type Room = {
    letter: string,
    rows: number, 
    cols: number,
    plan: Board,
    grid: Board,
    doors: Door[]
    size: number
}

const toDoor = (board: Board, row: number, col: number): Door => {

    const visited = new Set<number>();
    const queue = new Queue<Node>();
    queue.enqueue({row, col, depth: 0})

    const outs: Out[] = [];

    while (!queue.isEmpty()) {
        const node = queue.dequeue()!;
        const idx = rowMajor(node.row, node.col, board.cols);
        if (visited.has(idx)) {
            continue;
        }

        const neighbors = neighborPositions(node.row, node.col, false)
            .map(pos => ({pos, symbol: get(board, pos[0], pos[1])}));

        const out = neighbors.filter(nb => nb.symbol === OUTSIDE).length > 0;
        if (node.depth != 0 && out) {
            outs.push({row: node.row, col: node.col, distance: node.depth })
        }

        visited.add(idx);

        neighbors.filter(nb => nb.symbol === PATH).forEach(nb => {
            queue.enqueue({row: nb.pos[0], col: nb.pos[1], depth: node.depth + 1})
        })
    }

    return  {
        row,
        col,
        outs
    }
}
const toDoors = (board: Board): Door[] => {
    const doors: Door[] = [];
    [0, board.rows-1].forEach(row => {
        for (let c = 0; c < board.cols; c++) {
            const symbol = get(board, row, c);
            if (symbol === PATH) {
                doors.push(toDoor(board, row, c));
            }
        }
    });

    [0, board.cols-1].forEach(col => {
        for (let r = 0; r < board.rows; r++) {
            const symbol = get(board, r, col);
            if (symbol === PATH) {
                doors.push(toDoor(board, r, col));
            }
        }
    });

    return doors;
}

const toRoom = (lines: string[]): Room => {
    let letter = '';

    const planLines: string[] = [];
    const gridLines: string[] = [];

    let spaces = 0;
    for (let i = 0; i < lines.length; i++) {
        if (/Room/.test(lines[i])) {
            letter = lines[i].substring(6, 7);
        } else if (lines[i] == '') {
            spaces++;
        } else if (spaces == 1) {
            planLines.push(lines[i]);
        } else if (spaces == 2) {
            gridLines.push(lines[i]);
        }
    }

    const grid = toBoard(gridLines, LETTERS);
    const plan = toBoard(planLines, LETTERS);


    return {
        letter, 
        cols: grid.cols,
        rows: grid.rows,
        plan, 
        grid, 
        doors: toDoors(grid),
        size: grid.cols
    }
}

const toRooms = (lines: string[]): Map<number, Room> => {
    let emptyLine = 0;
    let cursor = 0;
    for (;;) {
        if (lines[cursor] == '') {
            emptyLine++;
        }

        if (emptyLine == 3) {
            break;
        }

        cursor++;
    }

    const rooms = new Map<number, Room>();
    for (let i = 0; i < lines.length; i = i + cursor + 2) {
        const room = toRoom(lines.slice(i, i + cursor));
        rooms.set(LETTERS.indexOf(room.letter), room);
    }

    return rooms;
}

type Node = {
    row: number, 
    col: number,
    depth: number;
}

type RoomDoor = {
    room: Room
    roomPosition: {
        row: number, 
        col: number
    },
    door: Door
}

type RoomDoorNode = {
    depth: number,
    roomDoor: RoomDoor
}

export const part1 = (lines: string[]): number => {
    const rooms = toRooms(lines);
    const tRoom = rooms.get(LETTERS.indexOf('T'))!.plan;

    const startingDoors: RoomDoor[] = [];
    for (let r = 0; r < tRoom.rows; r++) {
        const ridx = get(tRoom, r, 0);

        const room = rooms.get(ridx)!;
        const doors = room.doors
                .filter(door => door.col == 0)
                .filter(door => door.outs.length > 0)
                .map(door => ({ room, roomPosition: {row: r, col: 0}, door }));

        startingDoors.push(...doors);

    }

    const queue = new PriorityQueue<RoomDoorNode>();
    startingDoors.forEach(door => queue.enqueue({
        depth: 0,
        roomDoor: door
    }, 0))

    console.dir(queue);

    const visited = new Set<string>();
    while (!queue.isEmpty()) {
        const node = queue.dequeue()!;
        const [mRow, mCol] = [
            node.roomDoor.roomPosition.row * node.roomDoor.room.size + node.roomDoor.door.row, 
            node.roomDoor.roomPosition.col * node.roomDoor.room.size + node.roomDoor.door.col
        ];

        const dIdx = [mRow, mCol].join('#');
        if (visited.has(dIdx)) {
            continue;
        }

        if (node.roomDoor.roomPosition.col == tRoom.cols - 1 && node.roomDoor.door.col === node.roomDoor.room.size - 1) {
            return node.depth;
        }


        node.roomDoor.door.outs.forEach(out => {
            queue.enqueue({
                depth: node.depth + out.distance,
                roomDoor: {
                    room: node.roomDoor.room,
                    roomPosition: node.roomDoor.roomPosition,
                    door: node.roomDoor.room.doors.find(door => 
                        door.row == out.row && door.col == out.col
                    )!
                }
            }, node.depth + out.distance)
        })

        node.roomDoor.door.outs.forEach(out => {
            const nbs = neighborPositions(out.row, out.col, false).map(nb => ({
                nb, symbol: get(node.roomDoor.room.grid, nb[0], nb[1])
            })).filter(nb => nb.symbol === OUTSIDE).forEach(nb => {
                if (nb.nb[0] == node.roomDoor.room.rows) { // look down
                    const crIdx = get(tRoom, node.roomDoor.roomPosition.row + 1, node.roomDoor.roomPosition.col);  

                    if (crIdx !== OUTSIDE) {
                        const crRoom = rooms.get(crIdx)!;
                        crRoom.doors
                            .filter(door => door.col == out.col && door.row == out.row - crRoom.rows + 1).forEach(door => {
                                queue.enqueue({
                                    depth: node.depth + out.distance + 1,
                                    roomDoor: {
                                        room: crRoom,
                                        roomPosition: {
                                            row: node.roomDoor.roomPosition.row + 1,
                                            col: node.roomDoor.roomPosition.col
                                        },
                                        door: door
                                    }
                                }, node.depth + out.distance + 1);
                            })
                    }
                } else if (nb.nb[0] < 0) { // look up
                    const crIdx = get(tRoom, node.roomDoor.roomPosition.row - 1, node.roomDoor.roomPosition.col);  
                    if (crIdx !== OUTSIDE) {
                        const crRoom = rooms.get(crIdx)!;
                        crRoom.doors
                        .filter(door => door.col == out.col && door.row == (out.row + crRoom.rows - 1)).forEach(door => {
                            queue.enqueue({
                                depth: node.depth + out.distance + 1,
                                roomDoor: {
                                    room: crRoom,
                                    roomPosition: {
                                        row: node.roomDoor.roomPosition.row - 1,
                                        col: node.roomDoor.roomPosition.col
                                    },
                                    door: door
                                }
                            }, node.depth + out.distance + 1);
                        })
                    }

                } else if (nb.nb[1] == node.roomDoor.room.cols) { // look right
                    const crIdx = get(tRoom, node.roomDoor.roomPosition.row, node.roomDoor.roomPosition.col + 1);  
                    if (crIdx !== OUTSIDE) {
                        const crRoom = rooms.get(crIdx)!;
                        crRoom.doors
                        .filter(door => (door.col == out.col - crRoom.cols + 1) && door.row == out.row).forEach(door => {
                            queue.enqueue({
                                depth: node.depth + out.distance + 1,
                                roomDoor: {
                                    room: crRoom,
                                    roomPosition: {
                                        row: node.roomDoor.roomPosition.row,
                                        col: node.roomDoor.roomPosition.col + 1
                                    },
                                    door: door
                                }
                            }, node.depth + out.distance + 1);
                        })
                    }
                } else if (nb.nb[1] < 0) { // look left
                    const crIdx = get(tRoom, node.roomDoor.roomPosition.row, node.roomDoor.roomPosition.col - 1);  
                    if (crIdx !== OUTSIDE) {
                        const crRoom = rooms.get(crIdx)!;
                        crRoom.doors
                        .filter(door => (door.col == out.col + crRoom.cols - 1) && door.row == out.row).forEach(door => {
                            queue.enqueue({
                                depth: node.depth + out.distance + 1,
                                roomDoor: {
                                    room: crRoom,
                                    roomPosition: {
                                        row: node.roomDoor.roomPosition.row,
                                        col: node.roomDoor.roomPosition.col - 1
                                    },
                                    door: door
                                }
                            }, node.depth + out.distance + 1);
                        })
                    }
                }
            });
        })

        visited.add(dIdx);

    }


    return 0;


}

export const part2 = (lines: string[]): number => {
    return 0;
}
