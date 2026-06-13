import { toLineIterator } from '@zokugun/text-line-utils';
import { type DResult } from '@zokugun/xtry';
import { parsePatch } from './parse/parse-patch.js';
import { type UniDiff } from './types.js';
import { toMemoryIterator } from './utils/memory-iterator.js';

export function parseUnidiff(source: string): DResult<UniDiff> {
	const iterator = toMemoryIterator(toLineIterator(source));

	return parsePatch(iterator);
}
