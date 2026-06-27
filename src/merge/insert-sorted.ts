import type { Hunk } from '../types.js';

export function insertSorted(hunks: Hunk[], candidate: Hunk): void {
	let index = 0;

	while(index < hunks.length && hunks[index].oldStart <= candidate.oldStart) {
		index += 1;
	}

	hunks.splice(index, 0, candidate);
}
