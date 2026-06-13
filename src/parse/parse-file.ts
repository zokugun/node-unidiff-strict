import type { File } from '../types.js';

export function parseFile(line: string): File {
	const data = line.slice(4).trim().split('\t', 2);

	const name = data[0];

	if(data.length > 1) {
		return {
			name,
			timestamp: data[1],
		};
	}
	else {
		return {
			name,
		};
	}
}
