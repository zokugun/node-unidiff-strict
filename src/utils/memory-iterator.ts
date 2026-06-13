export type MemoryIterator<T> = {
	[Symbol.iterator](): IterableIterator<T>;
	countIteration(): number;
	next(value?: T): IteratorResult<T>;
	pushBack(value: T): void;
};

export function toMemoryIterator<T>(iterator: IterableIterator<T>): MemoryIterator<T> {
	return new MemoryIteratorImpl(iterator);
}

class MemoryIteratorImpl<T> implements IterableIterator<T> { // {{{
	private readonly buffer: T[] = [];
	private count = 0;
	private finished = false;

	constructor(private readonly inner: IterableIterator<T>) {}

	[Symbol.iterator](): IterableIterator<T> {
		return this;
	}

	countIteration(): number {
		return this.count;
	}

	isDone(): boolean {
		return this.finished && this.buffer.length === 0;
	}

	next(value?: T): IteratorResult<T> {
		if(this.buffer.length > 0) {
			const v = this.buffer.shift()!;
			return { value: v, done: false };
		}

		this.count++;
		const result = this.inner.next(value as T);
		this.finished = Boolean(result.done);
		return result;
	}

	pushBack(value: T): void {
		this.buffer.unshift(value);
	}
} // }}}
