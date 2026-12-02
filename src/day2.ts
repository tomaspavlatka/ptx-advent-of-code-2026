import { readLines } from "./shared/line-reader";

const maze: string[] = ['r', 'o', 'y', 'g', 'b', 'v']
const distances: Map<string, Map<string, number>> = new Map([
    ['r', new Map<string, number>([['r', 6], ['o', 1], ['y', 2], ['g', 3], ['b', 4], ['v', 5]])],
    ['o', new Map<string, number>([['r', 5], ['o', 6], ['y', 1], ['g', 2], ['b', 3], ['v', 4]])],
    ['y', new Map<string, number>([['r', 4], ['o', 5], ['y', 6], ['g', 1], ['b', 2], ['v', 3]])],
    ['g', new Map<string, number>([['r', 3], ['o', 4], ['y', 5], ['g', 6], ['b', 1], ['v', 2]])], 
    ['b', new Map<string, number>([['r', 2], ['o', 3], ['y', 4], ['g', 5], ['b', 6], ['v', 1]])], 
    ['v', new Map<string, number>([['r', 1], ['o', 2], ['y', 3], ['g', 4], ['b', 5], ['v', 6]])] 
]);

export const part1 = (sample: boolean): number => {
    const plan = readLines(2, 1, sample)[0].split('');
    return countDistance(plan);
}

export const part2 = (sample: boolean): number => {
    let cursor = 'r';
    let plan = readLines(2, 2, sample)[0].split('');

    let optimalPlan: string[] = [];
    while (plan.length > 0) {
        let winner = '';
        plan.forEach(letter => {
            if (winner == '') {
                winner = letter;
            } else {
                let cursorDistances = distances.get(cursor)!;
                let winnerDistance = cursorDistances.get(winner)!;
                let letterdistance = cursorDistances.get(letter)!;

                if (letterdistance > winnerDistance) {
                    winner = letter;
                }
            }
        });

        optimalPlan.push(winner);
        cursor = winner;

        plan[plan.indexOf(winner)] = '';
        plan = plan.filter(p => p != '');
    }

    return countDistance(optimalPlan);
}

const countDistance = (plan: string[]): number => {
    let idx = 0;
    let steps: Map<number, number> = new Map();

    plan.forEach((letter, sidx) => {
        let step = 0;
        if (maze[idx] == letter) {
            idx++;
            if (idx > maze.length - 1) {
                idx = 0;
            }
            step++;
        }

        for (let i = idx; i < maze.length; i++) {
            if (maze[i] == letter) {
                idx = i;
                if (idx == maze.length) {
                    idx = 0;
                }
                break;
            }

            step++;

            if (i == maze.length-1) {
                i = -1;
            }
        }

        steps.set(sidx, step);
    })

    return [...steps.values()].reduce((a, b) => a + b, 0);
}
