import { pushFileLine } from './stringify/push-file-line.js';
import { stringifyChangeLine } from './stringify/stringify-change-line.js';
import { stringifyHunkHeader } from './stringify/stringify-hunk-header.js';
import type { Unidiff } from './types.js';

export function stringifyUnidiff(diff: Unidiff): string {
	const lines: string[] = [];

	pushFileLine(diff.oldFile, '---', lines);
	pushFileLine(diff.newFile, '+++', lines);

	for(const hunk of diff.hunks) {
		lines.push(stringifyHunkHeader(hunk));

		for(const change of hunk.changes) {
			lines.push(stringifyChangeLine(change));
		}
	}

	if(lines.length === 0) {
		return '';
	}

	return `${lines.join('\n')}\n`;
}
