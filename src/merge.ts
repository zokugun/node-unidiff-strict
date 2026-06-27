import { type DResult, err, ok } from '@zokugun/xtry';
import { absorbIntoEditableHunk } from './merge/absorb-into-editable-hunk.js';
import { equalHunks } from './merge/equal-hunks.js';
import { findConflictIndex } from './merge/find-conflict-index.js';
import { insertSorted } from './merge/insert-sorted.js';
import { rebaseHunk } from './merge/rebase-hunk.js';
import { recomputeNewStarts } from './merge/recompute-new-starts.js';
import { resolveFileMetadata } from './merge/resolve-file-metadata.js';
import { parseUnidiff } from './parse.js';
import type { Hunk, Unidiff } from './types.js';

export function mergeUnidiff(diffs: Array<Unidiff | string>): DResult<Unidiff> {
	if(diffs.length < 2) {
		return err('Malformed unidiff merge: at least two diffs are required.');
	}

	const unidiffs: Unidiff[] = [];

	for(const diff of diffs) {
		if(typeof diff === 'string') {
			const result = parseUnidiff(diff);
			if(result.fails) {
				return result;
			}

			unidiffs.push(result.value);
		}
		else {
			unidiffs.push(diff);
		}
	}

	const fileMetadata = resolveFileMetadata(unidiffs);
	if(fileMetadata.fails) {
		return fileMetadata;
	}

	const mergedHunks: Hunk[] = [];

	for(const [diffIndex, diff] of unidiffs.entries()) {
		const rebased: Hunk[] = [];

		for(const [hunkIndex, hunk] of diff.hunks.entries()) {
			const absorbed = absorbIntoEditableHunk(mergedHunks, hunk);
			if(absorbed.fails) {
				return err(`Malformed unidiff merge: conflict while rebasing hunk ${hunkIndex + 1} of diff ${diffIndex + 1} (${absorbed.error}).`);
			}

			if(absorbed.value) {
				continue;
			}

			const rebasedHunk = rebaseHunk(mergedHunks, hunk);
			if(rebasedHunk.fails) {
				return err(`Malformed unidiff merge: conflict while rebasing hunk ${hunkIndex + 1} of diff ${diffIndex + 1} (${rebasedHunk.error}).`);
			}

			rebased.push(rebasedHunk.value);
		}

		for(const candidate of rebased) {
			const conflict = findConflictIndex(mergedHunks, candidate);
			if(conflict === -1) {
				insertSorted(mergedHunks, candidate);
				continue;
			}

			const existing = mergedHunks[conflict];
			if(equalHunks(existing, candidate)) {
				continue;
			}

			return err(`Malformed unidiff merge: overlapping hunks around line ${candidate.oldStart} between diff ${diffIndex + 1} and previously merged hunks.`);
		}
	}

	recomputeNewStarts(mergedHunks);

	return ok({
		hunks: mergedHunks,
		newFile: fileMetadata.value.newFile,
		oldFile: fileMetadata.value.oldFile,
	});
}
