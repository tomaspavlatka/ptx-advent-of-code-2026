export const part1 = (lines: string[]): number => {
    return lines
        .map(line => line.split(' = ')[1])
        .map(line => line.split(' if acc '))
        .map(line => line.map(part => part.split(' ')))
        .reduce((a, b) => {
            if ((b[1] ?? []).length > 0) {
                if (b[1][0] === '<' && a >= +b[1][1]) {
                    return a;
                }

                if (b[1][0] === '>' && a <= +b[1][1]) {
                    return a;
                }
            }

            const instruction = b[0][1];
            const number = b[0][0] === 'acc' ? +b[0][2] : +b[0][0];

            return instruction == '+' ? a + number : number - a;
        }, 2026);
}

const checkNumber = (condition: string[], operation: string, num: number, root: number): {ran: number[], skipped: number[]} => {
    const result = {ran: [] as number[], skipped: [] as number[]}
    const skip = validateConditions(condition, root);
    if (!skip) {
        result.skipped.push(root);
    }

    const before = calculateReverse(operation, num, root);
    const wouldRun = validateConditions(condition, before);
    if (wouldRun) {
        result.ran.push(before)
    }

    return result;
}

export const part2 = (lines: string[]): number => {
    const instructions = lines
        .reverse()
        .map(line => line.split(' = ')[1])
        .map(line => line.split(' if acc '))
        .map(line => line.map(part => part.split(' ')));

    let ranges = new Set<string>(['2026:2026']);

    let step = 10;
    for (const instruction of instructions) {
        const operation = instruction[0][1];
        const number = instruction[0][0] == 'acc' ? +instruction[0][2] : +instruction[0][0]
        const condition = instruction[1] ?? [];

        const newSet = new Set<string>();

        for (const range of ranges.values()) {

            const [start, end] = range.split(':').map(n => +n);
            const startResult = checkNumber(condition, operation, number, start) ;
            const endResult = checkNumber(condition, operation, number, end)

            const ran = [...startResult.ran, ...endResult.ran].sort((a, b) => a - b);
            const skipped = [...startResult.skipped, ...endResult.skipped].sort((a, b) => a - b);

            if (ran.length == 2) {
                newSet.add(ran.join(':'));
            } else if (ran.length === 1) {
                const end = condition[0] == '>' ? +condition[1]+1 : +condition[1]-1;
                newSet.add([...ran, end].sort((a, b) => a - b).join(':'));
            }

            if (skipped.length == 2) {
                newSet.add(skipped.join(':'));
            } else if (skipped.length === 1) {
                newSet.add([...skipped, +condition[1]].sort((a, b) => a - b).join(':'));
            }
        }

        ranges = consolidateRanges(newSet);
    }

    return [...ranges.values()]
        .map(range => range.split(':').map(r => +r))
        .map(range => range[1] - range[0] + 1)
        .reduce((a, b) => a + b, 0);
}

const consolidateRanges = (ranges: Set<string>): Set<string> => {
    if (ranges.size < 2) {
        return ranges;
    }

    const consolidated = [...ranges.values()].sort((a, b) => +a.split(':')[0] - +b.split(':')[0]);

    const final = new Set<string>();
    let current = consolidated[0].split(':').map(n => +n);;
    for (let i = 1; i < consolidated.length; i++) {
        const range = consolidated[i].split(':').map(n => +n);
        if (current[1] == range[0] - 1) {
            current[1] = range[1];
        } else {
            final.add(current.join(':'));
            current = range;
        }
    }

    final.add(current.join(':'));

    return final;
}

const calculateReverse = (instruction: string, root: number, num: number): number => {
    return instruction == '+' ? num - root : root - num;
}

const validateConditions = (condition: string[], root: number): boolean => {
    return condition.length == 0 
        ? true 
        : condition[0] == '<' ? root < +condition[1] : root > +condition[1];
}
