export const toOctal = (num: number): number => {
    const numbs: number[] = [];
    let n = num;
    for (;;) {
        const remainder = n % 8;
        numbs.push(remainder);
        n = Math.floor(n / 8);

        if (n == 0) {
            break;
        }
    }

    let str = '';
    for (let i = numbs.length - 1; i >= 0; i--) {
        str += numbs[i];
    }

    return +str;
}

const toValue = (current: number, instruction: string): number =>{
    if (instruction === 'bksp') {
        const str = '' + current;

        return str.length < 2 ? 0 : +str.substring(0, str.length-1);
    } 

    if (instruction === 'oct') {
        return toOctal(current);
    } 

    if (instruction.indexOf('->') !== -1) {
        const [find, replace] = instruction.split('->');

        return +(('' + current).split(find).join(replace));
    } 

    if (instruction.indexOf('/') !== -1) {
        return Math.floor(current / +instruction.substring(1))
    } 

    if (instruction.indexOf('*') !== -1) {
        return current * +instruction.substring(1);
    } 

    return current == 0 ? +instruction : +('' + current + +instruction);
}

export const toResult = (instructions: string[]): number => {
    return instructions.reduce((current, instruction) => toValue(current, instruction), 0);
}

const permutation = (items: string[]): string[][] => {
    const combinations: string[][] = [];
    for (let i = 0; i < items.length; i++) {
        combinations.push([items[i]]);
        for (let j = 0; j < items.length; j++) {
            combinations.push([items[i], items[j]]);
            for (let k = 0; k < items.length; k++) {
                combinations.push([items[i], items[j], items[k]]);
            }
        }
    }

    return combinations;
}

export const part1 = (lines: string[]): number => {
    const opts = lines[0].split(' ')
        .map(i => i.substring(1, i.length - 1));

    const set: Set<number> = new Set();
    permutation(opts).forEach(p => set.add(toResult(p)));

    return [...set.values()].reduce((a, b) => a + b, 0);
}


const bfs = (graph: string[], start: number): number[] => {
    const visited: Set<number> = new Set();
    const queue: number[] = [];
    const result: number[] = [];

    visited.add(start);
    queue.push(start);

    while (queue.length > 0) {
        const node = queue.shift()!;
        result.push(node);

        for (let i = 0; i < graph.length; i++) {
            const value = toValue(node, graph[i]);

            if (value <= 9999 && !visited.has(value)) {
                queue.push(value);
                visited.add(value);
            }
        }
    }

    return result;
}

export const part2 = (lines: string[]): number => {
    const opts = lines[0].split(' ')
        .map(i => i.substring(1, i.length - 1));

    return bfs(opts, 0).reduce((a, b) => a + b, 0);
}
