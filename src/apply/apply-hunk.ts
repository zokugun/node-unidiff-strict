import type { Hunk } from '../types.js';

export function applyHunk(sourceLines: string[], sourceCursor: number, target: number, hunk: Hunk, outputLines: string[]): number {
	outputLines.push(...sourceLines.slice(sourceCursor, target));

	sourceCursor = target;

	for(const change of hunk.changes) {
		if(change.kind === 'insertion') {
			outputLines.push(change.text);
		}
		else {
			if(change.kind === 'context') {
				outputLines.push(sourceLines[sourceCursor]);
			}

			sourceCursor += 1;
		}
	}

	return sourceCursor;
}
