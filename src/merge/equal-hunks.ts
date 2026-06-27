import type { Hunk } from '../types.js';

export function equalHunks(a: Hunk, b: Hunk): boolean {
	if(a.oldStart !== b.oldStart || a.oldLength !== b.oldLength || a.newLength !== b.newLength || a.changes.length !== b.changes.length) {
		return false;
	}

	for(let index = 0; index < a.changes.length; index += 1) {
		const left = a.changes[index];
		const right = b.changes[index];

		if(left.kind !== right.kind || left.text !== right.text) {
			return false;
		}
	}

	return true;
}
