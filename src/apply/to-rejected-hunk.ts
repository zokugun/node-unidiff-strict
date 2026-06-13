import type { Hunk, Change } from '../types.js';

export function toRejectedHunk(hunk: Hunk, changes: Change[] = hunk.changes): string {
	const lines = [`@@ -${hunk.oldStart},${hunk.oldLength} +${hunk.newStart},${hunk.newLength} @@`];

	for(const change of changes) {
		switch(change.kind) {
			case 'context': {
				lines.push(` ${change.text}`);
				break;
			}

			case 'deletion': {
				lines.push(`-${change.text}`);
				break;
			}

			case 'insertion': {
				lines.push(`+${change.text}`);
				break;
			}
		}
	}

	return lines.join('\n');
}
