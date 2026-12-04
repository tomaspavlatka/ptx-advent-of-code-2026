export const part1 = (lines: string[]): number => {
    return lines.map(line => instructionCount(line)).reduce((a, b) => a + b, 0);
}

export const part2 = (lines: string[]): number => {
    return instructionCount(lines.join(""));
}

const instructionCount = (line: string): number => {
    for (let c = 1; c <= line.length; c++) {
        const map: Map<number, Set<string>> = new Map();
        for (let i = 0; i < line.length; i++) {
            const chr = line.substring(i, i+1);
            if (chr == '?') {
                continue;
            }

            let remainder = i % c;
            const letters = map.get(remainder) || new Set();
            letters.add(chr);

            map.set(remainder, letters);
        }

        const v = [...map.values()].filter(s => s.size > 1);
        if (v.length == 0) {
            return c;
        } 
    }

    return 0;
}

