import { Board, get, neighborPositions, OUTSIDE, rowMajor, set, toBoard } from "./shared/board";
import { PriorityQueue } from "./shared/priority-queue";
import { Queue } from "./shared/queue";

const LETTERS = [
    'T', 't', '2', '9',
    'b', 'B', 'c', 'C', 'd', 'D', 'f', 'F', 'g', 'G', 'h', 'H', 'j', 'J', 'k', 'K',
    'm', 'M', 'n', 'N', 'p', 'P', 'q', 'Q', 'r', 'R', 's', 'S', 'v', 'V', 'w', 'W',
    '#', '.',
];
const PATH = LETTERS.indexOf('.');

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

const expand = (rooms: Map<number, Room>, room: Room): Board => {
    const newSize = room.rows * room.cols;

    const board: Board = {
        rows: newSize,
        cols: newSize,
        grid: new Int8Array(newSize * newSize)
    }

    for (let r = 0; r < room.rows; r++) {
        for (let c = 0; c < room.cols; c++) {
            const idx = rooms.get(get(room.plan, r, c))!;

            for (let rr = 0; rr < idx.rows; rr++) {
                for (let rc = 0; rc < idx.cols; rc++) {
                    const mR = r * idx.rows + rr;
                    const mC = c * idx.cols + rc;

                    set(board, mR, mC, get(idx.plan, rr, rc))
                }
            }
        }
    }

    return board;
}

const toTest = (rooms: Map<number, Room>, room: Room): Board => {
    const board = {
        rows: 25,
        cols: 25,
        grid: new Int8Array(25 * 25)
    }

    for (let r = 0; r < room.rows; r++) {
        for (let c = 0; c < room.cols; c++) {
            const rIdx = get(room.plan, r, c);
            const rRoom = rooms.get(rIdx)!;

            for (let rr = 0; rr < rRoom.rows; rr++) {
                for (let rc = 0; rc < rRoom.cols; rc++) {
                    set(board, r * rRoom.rows + rr, c * rRoom.cols + rc, get(rRoom.grid, rr, rc));
                }
            }
        }
    }

    return board;
}

type MiddleDoor = {
    room: { row: number, col: number, idx: number }
    door: { row: number, col: number } 
}

const middleDoors = (plan: Board, blockSize: number, roomSize: number): MiddleDoor[] => {
    const middle = Math.floor((blockSize - 1) / 2);

    return [
        {row: 0, col: middle},
        {row: middle, col: 0},
        {row: middle, col: blockSize - 1},
        {row: blockSize - 1, col: middle},
    ].map(coord => {
        let row = 0;
        let col = 0;
        if (coord.col === 0) {
            row = Math.floor(coord.row / roomSize);
            col = 0;
        } else if (coord.row === 0) {
            row = 0;
            col = Math.floor(coord.col / roomSize);
        } else if (coord.row == blockSize - 1) {
            row = plan.rows - 1;
            col = Math.floor(coord.col / roomSize);
        } else if (coord.col == blockSize - 1) {
            row = Math.floor(coord.row / roomSize);
            col = plan.rows - 1;
        } 

        return {coord, roomIndex: get(plan, row!, col!), row, col}
    })
    .map(node => ({
        room: {row: node.row, col: node.col, idx: node.roomIndex},
        door: {row: node.coord.row % roomSize, col: node.coord.col % roomSize}
    }))
    ;
}

const isSamePosition = (given: {row: number, col: number}, expected: {row: number, col: number}): boolean => {
    return given.row === expected.row && given.col === expected.col;
}

const toExit = (rooms: Map<number, Room>, plan: Board, startDoor: MiddleDoor, targetDoor: MiddleDoor): number => {
    const queue = new PriorityQueue<RoomDoorNode>();

    const room = rooms.get(startDoor.room.idx)!;
    room.doors
        .filter(door => isSamePosition(door, startDoor.door))
        .forEach(door => {
            queue.enqueue({
                depth: 0, 
                roomDoor: { room, roomPosition: {row: startDoor.room.row, col: startDoor.room.col}, door }
            }, 0)
        });


    const visited = new Set<string>();
    while (!queue.isEmpty()) {
        const {depth, roomDoor} = queue.dequeue()!;
        const {roomPosition, room, door} = roomDoor;

        const [mRow, mCol] = [
            roomPosition.row * room.size + door.row, 
            roomPosition.col * room.size + door.col
        ];

        const dIdx = [mRow, mCol].join('#');
        if (visited.has(dIdx)) {
            continue;
        }


        if (isSamePosition(roomPosition, targetDoor.room) && isSamePosition(door, targetDoor.door)) {
            return depth;
        }


        door.outs.forEach(out => {
            queue.enqueue({
                depth: depth + out.distance,
                roomDoor: {
                    room,
                    roomPosition,
                    door: room.doors.find(door => isSamePosition(door, out))!
                }
            }, depth + out.distance)
        })

        door.outs.forEach(out => {
            neighborPositions(out.row, out.col, false)
                .filter(([row, col]) => row < 0 || col < 0 || row >= room.rows || col >= room.cols)
                .forEach(([row, col]) => {
                    if (row == room.rows) { // look down
                        const crIdx = get(plan, roomPosition.row + 1, roomPosition.col);  

                        if (crIdx !== OUTSIDE) {
                            const crRoom = rooms.get(crIdx)!;
                            crRoom.doors
                                .filter(door => door.col == out.col && door.row == out.row - crRoom.rows + 1).forEach(door => {
                                    queue.enqueue({
                                        depth: depth + out.distance + 1,
                                        roomDoor: {
                                            room: crRoom,
                                            roomPosition: { row: roomPosition.row + 1, col: roomPosition.col },
                                            door: door
                                        }
                                    }, depth + out.distance + 1);
                                })
                        }
                    } else if (row < 0) { // look up
                        const crIdx = get(plan, roomPosition.row - 1, roomPosition.col);  
                        if (crIdx !== OUTSIDE) {
                            const crRoom = rooms.get(crIdx)!;
                            crRoom.doors
                            .filter(door => door.col == out.col && door.row == (out.row + crRoom.rows - 1)).forEach(door => {
                                queue.enqueue({
                                    depth: depth + out.distance + 1,
                                    roomDoor: {
                                        room: crRoom,
                                        roomPosition: {
                                            row: roomPosition.row - 1,
                                            col: roomPosition.col
                                        },
                                        door: door
                                    }
                                }, depth + out.distance + 1);
                            })
                        }

                    } else if (col == room.cols) { // look right
                        const crIdx = get(plan, roomPosition.row, roomPosition.col + 1);  
                        if (crIdx !== OUTSIDE) {
                            const crRoom = rooms.get(crIdx)!;
                            crRoom.doors
                            .filter(door => (door.col == out.col - crRoom.cols + 1) && door.row == out.row).forEach(door => {
                                queue.enqueue({
                                    depth: depth + out.distance + 1,
                                    roomDoor: {
                                        room: crRoom,
                                        roomPosition: {
                                            row: roomPosition.row,
                                            col: roomPosition.col + 1
                                        },
                                        door: door
                                    }
                                }, depth + out.distance + 1);
                            })
                        }
                    } else if (col < 0) { // look left
                        const crIdx = get(plan, roomPosition.row, roomPosition.col - 1);  
                        if (crIdx !== OUTSIDE) {
                            const crRoom = rooms.get(crIdx)!;
                            crRoom.doors
                            .filter(door => (door.col == out.col + crRoom.cols - 1) && door.row == out.row).forEach(door => {
                                queue.enqueue({
                                    depth: depth + out.distance + 1,
                                    roomDoor: {
                                        room: crRoom,
                                        roomPosition: {
                                            row: roomPosition.row,
                                            col: roomPosition.col - 1
                                        },
                                        door: door
                                    }
                                }, depth + out.distance + 1);
                            })
                        }
                    }
                });
        })


        visited.add(dIdx);

    }


    return -1;
}

export const part1 = (lines: string[]): number => {
    const rooms = toRooms(lines);

    let current = rooms;
    for (let i = 0; i < 9; i++) {
        let next = new Map<number, Room>();
        for (const [idx, room] of current.entries()) {
            const mDoors = middleDoors(room.plan, room.size * room.plan.rows, room.size);
            const pairs = mDoors.map(door => {
                    const outs = mDoors
                        .filter(d => !(isSamePosition(d.room, door.room) && isSamePosition(d.door, door.door)))
                        .map(d => ({d, path: toExit(current, room.plan, door, d)}))
                        .filter(d => d.path > 0)
                        .map(d => ({
                            distance: d.path, 
                            row: d.d.room.row * room.rows + d.d.door.row, 
                            col: d.d.room.col * room.cols + d.d.door.col
                        }));
    ;
                    return ({ 
                        outs, 
                        row: door.room.row * room.rows + door.door.row,
                        col: door.room.col * room.cols + door.door.col
                    });
                }).filter(door => door.outs.length > 0);

            const size = room.size * room.plan.rows;
            next.set(idx, {
                ...room,
                rows: size, 
                cols: size, 
                size, 
                doors: pairs
            });
        }

        current = next;
    }

    return current.get(0)!.doors.flatMap(door => door.outs.map(out => out.distance).filter(d => d !== undefined)).reduce((a, b) => a == 0 || (b !== undefined && b < a) ? b : a, 0);
}

export const part2 = (lines: string[]): number => {
    return 0;
}
