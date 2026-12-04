/*
 * Both parts are a frequency count (histogram): count each ID in a Map, sort the [id, count]
 * entries by count, and multiply the first three IDs. Part 1 sorts by count descending,
 * part 2 ascending.
 * Observation: the answer is only defined if the 3rd and 4th entries have different counts.
 * Otherwise "the three most common" has more than one answer, so pickThree throws instead of
 * picking one silently. Ties inside the three are fine (the real input has two IDs with count 6).
 * Time: O(n + k log k) for n lines and k distinct IDs. Space: O(k).
 * Rejected: a partial selection (quickselect or a heap of size 3) in O(n + k). With k < 1000
 * the sort costs nothing measurable, and it makes the tie check a single comparison.
 */

const countIds = (lines: string[]): Map<number, number> => {
    const counts = new Map<number, number>();
    for (const line of lines) {
        const id = Number(line);
        counts.set(id, (counts.get(id) ?? 0) + 1);
    }

    return counts;
};

const pickThree = (counts: Map<number, number>, order: 1 | -1): number => {
    const sorted = [...counts].sort(([, a], [, b]) => order * (a - b));
    if (sorted.length > 3 && sorted[2][1] === sorted[3][1]) {
        throw new Error(`Tie at the 3rd place: count ${sorted[2][1]}`);
    }

    return sorted.slice(0, 3).reduce((product, [id]) => product * id, 1);
};

export const part1 = (lines: string[]): number => {
    return pickThree(countIds(lines), -1);
}

export const part2 = (lines: string[]): number => {
    return pickThree(countIds(lines), 1);
}
