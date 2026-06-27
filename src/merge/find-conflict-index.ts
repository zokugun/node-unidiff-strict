import type { Hunk } from '../types.js';

export function findConflictIndex(hunks: readonly Hunk[], candidate: Hunk): number {
	for(const [index, hunk] of hunks.entries()) {
		if(isOverlapping(hunk, candidate)) {
			return index;
		}
	}

	return -1;
}

function isOverlapping(a: Hunk, b: Hunk): boolean {
	if(a.oldLength === 0 || b.oldLength === 0) {
		return false;
	}

	const aEnd = a.oldStart + a.oldLength;
	const bEnd = b.oldStart + b.oldLength;

	return a.oldStart < bEnd && b.oldStart < aEnd;
}
