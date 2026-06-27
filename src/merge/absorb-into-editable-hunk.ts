import { type DResult, err, ok, OK_FALSE, OK_TRUE } from '@zokugun/xtry';
import type { Change, Hunk } from '../types.js';
import { getCurrentStart } from './get-current-start.js';

export function absorbIntoEditableHunk(accepted: Hunk[], candidate: Hunk): DResult<boolean> {
	let delta = 0;

	for(const hunk of accepted) {
		const currentStart = getCurrentStart(hunk, delta);
		const currentEnd = currentStart + hunk.newLength;

		delta += hunk.newLength - hunk.oldLength;

		if(!isInsideEditableSpan(candidate, currentStart, currentEnd)) {
			continue;
		}

		const { oldChanges, newChanges } = splitChanges(hunk.changes);
		const localOldStart = Math.max(1, (candidate.oldStart - currentStart) + 1);

		const patch = applyHunkOnLines(newChanges, candidate, localOldStart);
		if(patch.fails) {
			return patch;
		}

		hunk.newLength = patch.value.length;
		hunk.changes = toChanges(oldChanges, patch.value);

		return OK_TRUE;
	}

	return OK_FALSE;
}

function applyHunkOnLines(lines: string[], hunk: Hunk, localOldStart: number): DResult<string[]> {
	const target = Math.max(0, localOldStart - 1);
	const { oldChanges, newChanges } = splitChanges(hunk.changes);

	if(target + oldChanges.length > lines.length) {
		return err('Malformed unidiff merge: source interval exceeds inserted content bounds.');
	}

	for(const [index, text] of oldChanges.entries()) {
		if(lines[target + index] !== text) {
			return err(`Malformed unidiff merge: source mismatch while composing inserted content at local line ${target + index + 1}.`);
		}
	}

	return ok([
		...lines.slice(0, target),
		...newChanges,
		...lines.slice(target + oldChanges.length),
	]);
}

function isInsideEditableSpan(candidate: Hunk, spanStart: number, spanEnd: number): boolean {
	if(candidate.oldLength === 0) {
		if(spanStart === spanEnd) {
			return candidate.oldStart === spanStart;
		}

		return candidate.oldStart >= spanStart && candidate.oldStart <= spanEnd;
	}

	const candidateEnd = candidate.oldStart + candidate.oldLength;

	return candidate.oldStart >= spanStart && candidateEnd <= spanEnd;
}

function splitChanges(changes: Change[]): { oldChanges: string[]; newChanges: string[] } {
	const oldChanges: string[] = [];
	const newChanges: string[] = [];

	for(const { kind, text } of changes) {
		if(kind === 'context') {
			oldChanges.push(text);
			newChanges.push(text);
		}
		else if(kind === 'deletion') {
			oldChanges.push(text);
		}
		else {
			newChanges.push(text);
		}
	}

	return { oldChanges, newChanges };
}

function toChanges(oldLines: string[], newLines: string[]): Hunk['changes'] {
	let prefix = 0;

	while(prefix < oldLines.length && prefix < newLines.length && oldLines[prefix] === newLines[prefix]) {
		prefix += 1;
	}

	let suffix = 0;

	while(
		suffix < oldLines.length - prefix
		&& suffix < newLines.length - prefix
		&& oldLines[oldLines.length - 1 - suffix] === newLines[newLines.length - 1 - suffix]
	) {
		suffix += 1;
	}

	const changes: Hunk['changes'] = [];

	for(const line of oldLines.slice(0, prefix)) {
		changes.push({ kind: 'context', text: line });
	}

	for(const line of oldLines.slice(prefix, oldLines.length - suffix)) {
		changes.push({ kind: 'deletion', text: line });
	}

	for(const line of newLines.slice(prefix, newLines.length - suffix)) {
		changes.push({ kind: 'insertion', text: line });
	}

	for(const line of oldLines.slice(oldLines.length - suffix)) {
		changes.push({ kind: 'context', text: line });
	}

	return changes;
}
