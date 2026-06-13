import { hasFinalEOL, toLines } from '@zokugun/text-line-utils';
import { type DResult, err, ok } from '@zokugun/xtry';
import { applyHunk } from './apply/apply-hunk.js';
import { matchesAt } from './apply/matches-at.js';
import { toRejectedHunk } from './apply/to-rejected-hunk.js';
import { parseUnidiff } from './parse.js';
import type { Change, Hunk, UniDiff } from './types.js';

export type ApplyUnidiffOptions = {
	ignorePreviouslyApplied?: boolean;
	reject?: boolean;
};

export function applyUnidiff(source: string, diff: string | UniDiff, options?: ApplyUnidiffOptions & { reject?: false }): DResult<string>;
export function applyUnidiff(source: string, diff: string | UniDiff, options: ApplyUnidiffOptions & { reject: true }): DResult<{ output: string; reject: string }>;
export function applyUnidiff(source: string, diff: string | UniDiff, options?: ApplyUnidiffOptions): DResult<string | { output: string; reject: string }>;
export function applyUnidiff(source: string, diff: string | UniDiff, options: ApplyUnidiffOptions = {}): DResult<string | { output: string; reject: string }> {
	options.ignorePreviouslyApplied ??= false;
	options.reject ??= false;

	let unidiff: UniDiff;

	if(typeof diff === 'string') {
		const result = parseUnidiff(diff);
		if(result.fails) {
			return result;
		}

		unidiff = result.value;
	}
	else {
		unidiff = diff;
	}

	const outputLines: string[] = [];
	const rejectedHunks: Hunk[] = [];
	const sourceHasTrailingLineBreak = hasFinalEOL(source);
	const sourceLines = toLines(source);
	let sourceCursor = 0;
	let sourceOffset = 0;

	if(sourceHasTrailingLineBreak) {
		sourceLines.pop();
	}

	for(const hunk of unidiff.hunks) {
		const target = Math.max(0, (hunk.oldStart - 1) + sourceOffset);

		if(target < sourceCursor) {
			return err(`Malformed unified diff: overlapping hunks around line ${hunk.oldStart}.`);
		}

		const oldChanges: Change[] = [];
		const newChanges: Change[] = [];
		let oldMatching = !options.ignorePreviouslyApplied;
		let newMatching = false;

		for(const change of hunk.changes) {
			if(change.kind === 'context') {
				oldChanges.push(change);
				newChanges.push(change);
			}
			else if(change.kind === 'deletion') {
				oldChanges.push(change);
				oldMatching = true;
			}
			else {
				newChanges.push(change);
				newMatching = options.ignorePreviouslyApplied;
			}
		}

		if(!oldMatching && !newMatching) {
			continue;
		}

		let oldMismatchLine: number | null = null;
		let newMismatchLine: number | null = null;

		if(oldMatching) {
			oldMismatchLine = matchesAt(sourceLines, target, oldChanges);

			if(oldMismatchLine === null) {
				sourceCursor = applyHunk(sourceLines, sourceCursor, target, hunk, outputLines);

				continue;
			}
		}

		if(newMatching) {
			newMismatchLine = matchesAt(sourceLines, target, newChanges);

			if(newMismatchLine === null) {
				outputLines.push(...sourceLines.slice(sourceCursor, target + newChanges.length));

				sourceCursor = target + newChanges.length;
				sourceOffset += newChanges.length - oldChanges.length;

				continue;
			}
			else if(options.ignorePreviouslyApplied) {
				oldMismatchLine = matchesAt(sourceLines, target, oldChanges);

				if(oldMismatchLine === null) {
					sourceCursor = applyHunk(sourceLines, sourceCursor, target, hunk, outputLines);

					continue;
				}
			}

			sourceOffset += oldChanges.length - newChanges.length;
		}

		if(options.reject) {
			rejectedHunks.push(hunk);
		}
		else {
			return err(`Unified diff mismatch at source line ${Math.max(oldMismatchLine ?? sourceCursor, newMismatchLine ?? sourceCursor) + 1}.`);
		}
	}

	outputLines.push(...sourceLines.slice(sourceCursor));

	const output = sourceHasTrailingLineBreak ? `${outputLines.join('\n')}\n` : outputLines.join('\n');

	if(options.reject) {
		const reject = rejectedHunks.map((hunk) => toRejectedHunk(hunk)).join('\n');

		return ok({
			output,
			reject: reject.length > 0 ? `${reject}\n` : '',
		});
	}
	else {
		return ok(output);
	}
}
