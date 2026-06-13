import { type DResult, err, OK } from '@zokugun/xtry';
import { type MemoryIterator } from '../utils/memory-iterator.js';

export const EOF_REGEX = /^\\\\ No newline at end of file\s*/;

export function skipHunk(match: RegExpExecArray, iterator: MemoryIterator<string>): DResult {
	const oldLength = Number(match[2] ?? '1');
	const newLength = Number(match[4] ?? '1');

	let oldCount = 0;
	let newCount = 0;

	for(const line of iterator) {
		if(line.length === 0) {
			oldCount += 1;
			newCount += 1;

			continue;
		}

		if(EOF_REGEX.test(line)) {
			continue;
		}

		const marker = line[0];

		switch(marker) {
			case ' ': {
				oldCount += 1;
				newCount += 1;

				break;
			}

			case '+': {
				newCount += 1;

				break;
			}

			case '-': {
				oldCount += 1;

				break;
			}

			default: {
				return err(`Malformed unified diff: unsupported hunk marker '${marker}' (${iterator.countIteration() + 1}).`);
			}
		}

		if(oldCount >= oldLength && newCount >= newLength) {
			break;
		}
	}

	return OK;
}
