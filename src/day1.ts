import { readLines } from "./shared/line-reader";

export const part1 = (sample: boolean): number => {
    const map = new Map<string, number>();
    readLines(1, 1, sample).reduce((a, b) => a.set(b, ((a.get(b) ?? 0) + 1)) , map);
    const sorted = [...map].sort((a, b) => a[1] - b[1]);

    let array: string[] = [];
    for (let i = sorted.length - 1; i > sorted.length - 4; i--) {
        array.push(sorted[i][0])
    }

    return array.reduce((a, b) => a * Number.parseInt(b) , 1)
}

export const part2 = (sample: boolean): number => {
    const map = new Map<string, number>();
    readLines(1, 1, sample).reduce((a, b) => a.set(b, ((a.get(b) ?? 0) + 1)) , map);
    const sorted = [...map].sort((a, b) => a[1] - b[1]);

    let array: string[] = [];
    for (let i = 0; i < 3; i++) {
        array.push(sorted[i][0])
    }

    return array.reduce((a, b) => a * Number.parseInt(b) , 1)
}
