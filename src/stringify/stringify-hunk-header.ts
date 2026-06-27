import type { Hunk } from '../types.js';

export function stringifyHunkHeader(hunk: Hunk): string {
	const oldStart = toSerializedStart(hunk.oldStart, hunk.oldLength);
	const newStart = toSerializedStart(hunk.newStart, hunk.newLength);

	return `@@ -${oldStart},${hunk.oldLength} +${newStart},${hunk.newLength} @@`;
}

function toSerializedStart(start: number, length: number): number {
	if(length === 0 && start !== 0) {
		return start - 1;
	}

	return start;
}

