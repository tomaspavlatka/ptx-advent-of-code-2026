export const part1 = (lines: string[]): string => {
    const seed = lines[0].replace('Seed: ', '');
    const password_start = +lines[1].replace('Password start: ', '');
    const password_length = +lines[2].replace('Password length: ', '');

    let step = 1;
    let circle = 0;
    let sequence = seed;

    while (sequence.length < password_length + password_start) {
        const part = sequence.slice(circle, circle + step); 
        for (let i = part.length; i > 0; i--) {
            sequence += part[i - 1];
        }

        circle++;
        step++;
    }

    return sequence.slice(password_start - 1, password_start + password_length - 1);
}

type Mirror = {
    start: number, 
    idx: number,
}

export const part2 = (lines: string[]): string => {
    const seed = lines[0].replace('Seed: ', '');
    const password_start = (+lines[1].replace('Password start: ', '')) + 100000000000000;
    const password_length = +lines[2].replace('Password length: ', '');

    const border = password_start + password_length;  
    const map = new Map<number, Mirror>();
    map.set(0, {start: 0, idx: 0}); 
    map.set(1, {start: seed.length, idx: 0}); 

    let step = 2;
    let start = seed.length;
    while (start < border) {
        const prev = map.get(step - 1)!;
         start = prev.start + step - 1;

        map.set(step, {start, idx: (step - 1) * 2});

        step++;
    }

    let password = '';
    for (let i = 0; i < password_length; i++) {
        password += getLetter(map, password_start + i - 1, seed);
    }

    return password;
}


const getLetter = (map: Map<number, Mirror>, idx: number, seed: string): string => {
    if (idx < seed.length) {
        return seed[idx];
    }

    let build_step: Mirror;
    for (const step of map.values()) {
        if (step.start > idx) {
            break;
        }

        build_step = step;
    }

    const diff = idx - build_step!.start;
    const new_idx = build_step!.idx - diff;

    return getLetter(map, new_idx, seed);
}
