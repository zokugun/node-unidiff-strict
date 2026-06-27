import { type DResult, err, ok } from '@zokugun/xtry';
import type { Unidiff, File } from '../types.js';

export function resolveFileMetadata(diffs: readonly Unidiff[]): DResult<{ newFile?: File; oldFile?: File }> {
	const first = diffs[0];

	for(const [index, diff] of diffs.entries()) {
		if(!equalFiles(first.oldFile, diff.oldFile) || !equalFiles(first.newFile, diff.newFile)) {
			return err(`Malformed unidiff merge: file metadata mismatch at diff ${index + 1}.`);
		}
	}

	return ok({
		newFile: first.newFile,
		oldFile: first.oldFile,
	});
}

function equalFiles(a: File | undefined, b: File | undefined): boolean {
	if(a === undefined || b === undefined) {
		return a === b;
	}

	return a.name === b.name;
}
