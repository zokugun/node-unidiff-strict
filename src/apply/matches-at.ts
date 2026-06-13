import type { Change } from '../types.js';

export function matchesAt(lines: string[], offset: number, changes: Change[]): number | null {
	for(const [index, change] of changes.entries()) {
		if(lines[offset + index] !== change.text) {
			return offset + index;
		}
	}

	return null;
}
