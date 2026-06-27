import { type DResult, err, ok } from '@zokugun/xtry';
import type { Hunk } from '../types.js';
import { getCurrentStart } from './get-current-start.js';

export function rebaseHunk(accepted: readonly Hunk[], hunk: Hunk): DResult<Hunk> {
	const start = hunk.oldStart;
	const end = hunk.oldStart + hunk.oldLength;

	if(intersectsEditedCurrentRange(accepted, start, end)) {
		return err('Malformed unidiff merge: source interval intersects previously edited lines.');
	}

	const mappedStart = mapCurrentToBase(accepted, start, 'start');
	if(mappedStart.fails) {
		return mappedStart;
	}

	const mappedEnd = mapCurrentToBase(accepted, end, 'end');
	if(mappedEnd.fails) {
		return mappedEnd;
	}

	return ok({
		changes: hunk.changes,
		newLength: hunk.newLength,
		newStart: hunk.newStart,
		oldLength: mappedEnd.value - mappedStart.value,
		oldStart: mappedStart.value,
	});
}

function intersectsEditedCurrentRange(accepted: readonly Hunk[], start: number, end: number): boolean {
	if(start === end) {
		return false;
	}

	let delta = 0;

	for(const hunk of accepted) {
		const currentStart = getCurrentStart(hunk, delta);
		const currentEnd = currentStart + hunk.newLength;

		if(start < currentEnd && currentStart < end) {
			return true;
		}

		delta += hunk.newLength - hunk.oldLength;
	}

	return false;
}

function mapCurrentToBase(accepted: readonly Hunk[], position: number, property: 'end' | 'start'): DResult<number> {
	let delta = 0;

	for(const hunk of accepted) {
		const currentStart = getCurrentStart(hunk, delta);
		const currentEnd = currentStart + hunk.newLength;

		if(position < currentStart) {
			break;
		}

		if(position >= currentEnd) {
			delta += hunk.newLength - hunk.oldLength;
			continue;
		}

		if(hunk.oldLength === 0) {
			return err(`Malformed unidiff merge: source ${property} is inside previously inserted lines.`);
		}

		if(hunk.oldLength === hunk.newLength) {
			return ok(hunk.oldStart + (position - currentStart));
		}

		return err(`Malformed unidiff merge: source ${property} is inside previously replaced lines.`);
	}

	return ok(position - delta);
}
