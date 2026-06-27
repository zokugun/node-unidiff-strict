import type { Hunk } from '../types.js';

export function getCurrentStart(hunk: Hunk, delta: number): number {
	if(hunk.oldLength === 0) {
		if(hunk.oldStart === 0) {
			return 1 + delta;
		}

		return hunk.oldStart + delta;
	}

	return hunk.oldStart + delta;
}
