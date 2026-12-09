export const OUTSIDE = -2;

export interface Board {
  rows: number;
  cols: number;
  grid: Int8Array
}

export const toBoard = (lines: string[], mapping: string[]): Board => {
    if (lines.length === 0) {
        return {rows: 0, cols: 0, grid: new Int8Array()}
    }

    const rows = lines.length;
    const cols = lines[0].length;
    const grid = new Int8Array(rows * cols);

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const code = mapping.indexOf(lines[row][col])
            if (code === -1) {
                throw new Error('Missing mapping for the index: ' + lines[row][col]);
            }

            grid[row * cols + col] = code;
        }
    }

    return {rows, cols, grid }
}

export const get = (board: Board, row: number, col: number): number => 
    row < 0 || row >= board.rows || col < 0 || col >= board.cols ? OUTSIDE : board.grid[row * board.cols + col];

export const set = (board: Board, row: number, col: number, value: number): void => { 
    board.grid[row * board.cols + col] = value };

export const clone = (board: Board): Board => ({...board, grid: board.grid.slice()});

export const count = (board: Board, code: number): number => board.grid.reduce((n, v) => n + (v === code ? 1: 0), 0);

export const toPicture = (board: Board, mapping: string[]): string => {
    return Array.from({ length: board.rows }, (_, r) => 
          Array.from(
              board.grid.subarray(r * board.cols, (r+1) * board.cols), 
              v => mapping[v] ?? '?'
          ).join(' ')).join("\n")
}
