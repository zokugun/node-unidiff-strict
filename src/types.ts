export type LineKind = 'context' | 'deletion' | 'insertion';

export type Change = {
	kind: LineKind;
	text: string;
};

export type Hunk = {
	changes: Change[];
	newLength: number;
	newStart: number;
	oldLength: number;
	oldStart: number;
};

export type File = {
	name: string;
	timestamp?: string;
};

export type UniDiff = {
	hunks: Hunk[];
	newFile?: File;
	oldFile?: File;
};
