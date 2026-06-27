import type { File } from '../types.js';

export function pushFileLine(file: File | undefined, marker: '---' | '+++', lines: string[]): void {
	if(file === undefined) {
		return;
	}

	if(file.timestamp === undefined) {
		lines.push(`${marker} ${file.name}`);
	}
	else {
		lines.push(`${marker} ${file.name}\t${file.timestamp}`);
	}
}
