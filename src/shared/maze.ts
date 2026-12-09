export interface Maze {
  rows: number;
  cols: number;
  symbols: Map<string, Set<string>>
  grid: Map<string, string>,
}

export interface Coordinates {
  row: number;
  col: number;
}

export const getSymbols = (maze: Maze, symbol: string): Set<string> => {
  return maze.symbols.get(symbol) || new Set();
}

export const getMaze = (lines: string[]): Maze => {
  const grid: Map<string, string> = new Map();
  const symbols: Map<string, Set<string>> = new Map();

  for (let row = 0; row < lines.length; row++) {
    const line = lines[row];
    for (let col = 0; col < line.length; col++) {
      const symbol = line[col];
      const coord = toStringCoord(row, col);
      grid.set(coord, symbol);

      const current = symbols.get(symbol) || new Set();
      current.add(toStringCoord(row, col));

      symbols.set(symbol, current);
    }
  }

  return {
    rows: lines.length, 
    cols: lines[0].length,
    symbols, 
    grid
  }
}

export const toStringCoord = (row: number, col: number): string => {
  return `r${row}-c${col}`;
}

export const DIRECTIONS = ['n' , 'ne' , 'e' , 'se' , 's' , 'sw' , 'w' , 'nw'] as const;

export type Direction = typeof DIRECTIONS[number];

export const moveInDirection = (coord: string, dir: Direction): string => {
  const coordinates = toCoordinates(coord);

  switch (dir) {
    case 'n': 
      return toStringCoord(coordinates.row - 1, coordinates.col);
    case 'ne': 
      return toStringCoord(coordinates.row - 1, coordinates.col + 1);
    case 'e': 
      return toStringCoord(coordinates.row, coordinates.col + 1);
    case 'se': 
      return toStringCoord(coordinates.row + 1, coordinates.col + 1);
    case 's': 
      return toStringCoord(coordinates.row + 1, coordinates.col);
    case 'sw': 
      return toStringCoord(coordinates.row + 1, coordinates.col - 1);
    case 'w': 
      return toStringCoord(coordinates.row, coordinates.col - 1);
    case 'nw': 
      return toStringCoord(coordinates.row - 1, coordinates.col - 1);
  }

}

export const toCoordinates = (coord: string): Coordinates => {
  const [row, col] = coord.split('-');

  return {
    row: +row.slice(1),
    col: +col.slice(1),
  }
}

export const isSame = (a: Coordinates, b: Coordinates): boolean => {
    return a.row === b.row && a.col === b.col;
}

export const toPicture = (maze: Maze) => {
    let pict = '';
    for (let r = 0; r < maze.rows; r++) {
        for (let c = 0; c < maze.cols; c++) {
            const coord = toStringCoord(r, c);
            pict += maze.grid.get(coord) + ' ';
        }

        pict += "\n";
    }

    return pict;

}
