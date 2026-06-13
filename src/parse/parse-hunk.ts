import { type DResult, err, ok } from '@zokugun/xtry';
import type { Change, Hunk } from '../types.js';
import { type MemoryIterator } from '../utils/memory-iterator.js';

export const EMPTY_CHANGE: Change = { kind: 'context', text: '' };
export const EOF_REGEX = /^\\\\ No newline at end of file\s*/;

export function parseHunk(match: RegExpExecArray, iterator: MemoryIterator<string>): DResult<Hunk> {
	const hunk: Hunk = {
		oldStart: Number(match[1]),
		oldLength: Number(match[2] ?? '1'),
		newStart: Number(match[3]),
		newLength: Number(match[4] ?? '1'),
		changes: [],
	};

	// If the chunk size is 0, the first number is one lower than one would expect.
	// https://www.artima.com/weblogs/viewpost.jsp?thread=164293
	if(hunk.oldLength === 0 && hunk.oldStart !== 0) {
		hunk.oldStart += 1;
	}

	if(hunk.newLength === 0 && hunk.newStart !== 0) {
		hunk.newStart += 1;
	}

	let oldCount = 0;
	let newCount = 0;

	for(const line of iterator) {
		if(line.length === 0) {
			hunk.changes.push(EMPTY_CHANGE);
			oldCount += 1;
			newCount += 1;

			continue;
		}

		if(EOF_REGEX.test(line)) {
			continue;
		}

		const marker = line[0];
		const text = line.slice(1);

		switch(marker) {
			case ' ': {
				hunk.changes.push({ kind: 'context', text });
				oldCount += 1;
				newCount += 1;

				break;
			}

			case '+': {
				hunk.changes.push({ kind: 'insertion', text });
				newCount += 1;

				break;
			}

			case '-': {
				hunk.changes.push({ kind: 'deletion', text });
				oldCount += 1;

				break;
			}

			default: {
				return err(`Malformed unified diff: unsupported hunk marker '${marker}' (${iterator.countIteration() + 1}).`);
			}
		}

		if(oldCount >= hunk.oldLength && newCount >= hunk.newLength) {
			break;
		}
	}

	return ok(hunk);
}
