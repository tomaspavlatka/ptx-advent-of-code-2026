export type Tuple<T> = [T,  number];

export class PriorityQueue<T> {
    heap: Tuple<T>[] = [];

    constructor() {}

    enqueue(item: T, priority: number) {
        this.heap.push([item, priority])

        let i = this.heap.length - 1;
        for (;;) {
            if (i == 0) {
                break;
            }

            const parent = this.parentIndex(i);
            if (this.heap[i][1] >= this.heap[parent][1]) {
                break;
            }

            [this.heap[i], this.heap[parent]] = [this.heap[parent], this.heap[i]]

            i = parent;
        }
    }

    dequeue(): T | undefined {
        if (this.heap.length === 0) {
            return undefined;
        }

        if (this.heap.length === 1) {
            return this.heap.pop()![0];
        }

        const item = this.heap[0];
        this.heap[0] = this.heap.pop()!;

        let i = 0;
        for (;;) {
            const swap = [1, 2]
                .map(c => 2 * i + c)
                .filter(idx => idx < this.heap.length)
                .map(idx => ({idx, v: this.heap[idx]}))
                .filter(num => num.v[1] < this.heap[i][1])
                .sort((a, b) => a.v[1] - b.v[1]);

            if (swap.length === 0) {
                break;
            }

            [this.heap[i], this.heap[swap[0].idx]] = [this.heap[swap[0].idx], this.heap[i]];

            i = swap[0].idx;
        }

        return item[0];
    }

    isEmpty(): boolean {
        return this.heap.length === 0;
    }
    

    childIndex(i: number, c: number): number {
        return 2 * i + c
    }

    parentIndex(i: number): number {
        return Math.floor((i - 1) / 2);
    }
}

