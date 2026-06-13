import { type DResult, err, ok } from '@zokugun/xtry';
import { type Hunk, type UniDiff } from '../types.js';
import { type MemoryIterator } from '../utils/memory-iterator.js';
import { parseFile } from './parse-file.js';
import { parseHunk } from './parse-hunk.js';
import { skipHunk } from './skip-hunk.js';

const ACTION_INDEX_REGEX = /^(?:inde |Index:) /;
const ACTION_OTHER_REGEX = /^(?:(?:deleted file|new file|new mode|old mode|rename|similarity|Only in)|(?:Added|Copied|Deleted|Modified):) /;
const HUNK_HEADER_REGEX = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/;

export function parsePatch(iterator: MemoryIterator<string>): DResult<UniDiff> {
	const diff: Partial<UniDiff> = {};
	const hunks: Hunk[] = [];

	let commandLine = false;
	let actionLine = false;
	let oldFileLine = false;
	let newFileLine = false;
	let skipHunks = false;

	for(const line of iterator) {
		if(line.length === 0) {
			// pass
		}
		else if(line.startsWith('diff ')) {
			if(newFileLine && commandLine) {
				iterator.pushBack(line);
				break;
			}

			commandLine = true;
			skipHunks = false;
		}
		else if(ACTION_INDEX_REGEX.test(line)) {
			if(actionLine) {
				iterator.pushBack(line);
				break;
			}

			actionLine = true;
			skipHunks = false;
		}
		else if(ACTION_OTHER_REGEX.test(line)) {
			skipHunks = true;
			break;
		}
		else if(line.startsWith('--- ')) {
			if(skipHunks) {
				continue;
			}

			if(oldFileLine) {
				iterator.pushBack(line);
				break;
			}

			diff.oldFile = parseFile(line);
			oldFileLine = true;
		}
		else if(line.startsWith('+++ ')) {
			if(skipHunks) {
				continue;
			}

			if(newFileLine) {
				iterator.pushBack(line);
				break;
			}

			diff.newFile = parseFile(line);
			newFileLine = true;
		}
		else {
			const match = HUNK_HEADER_REGEX.exec(line);

			if(match) {
				if(skipHunks) {
					const result = skipHunk(match, iterator);
					if(result.fails) {
						return result;
					}
				}
				else {
					const result = parseHunk(match, iterator);
					if(result.fails) {
						return result;
					}

					hunks.push(result.value);

					skipHunks = false;
				}
			}
		}
	}

	if(hunks.length === 0) {
		return err('Malformed unified diff: no hunk found.');
	}

	diff.hunks = hunks;

	return ok(diff as UniDiff);
}
