import type { Hunk } from '../types.js';

export function recomputeNewStarts(hunks: Hunk[]): void {
	let delta = 0;

	for(const hunk of hunks) {
		hunk.newStart = computeNewStart(hunk, delta);
		delta += hunk.newLength - hunk.oldLength;
	}
}

function computeNewStart(hunk: Hunk, delta: number): number {
	if(hunk.oldLength === 0) {
		if(hunk.oldStart === 0) {
			return 1 + delta;
		}

		return hunk.oldStart + delta;
	}

	if(hunk.newLength === 0) {
		return Math.max(0, hunk.oldStart + delta - 1);
	}

	return hunk.oldStart + delta;
}
