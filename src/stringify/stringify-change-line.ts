import type { Change } from '../types.js';

export function stringifyChangeLine(change: Change): string {
	switch(change.kind) {
		case 'context': {
			return ` ${change.text}`;
		}

		case 'deletion': {
			return `-${change.text}`;
		}

		case 'insertion': {
			return `+${change.text}`;
		}
	}
}
