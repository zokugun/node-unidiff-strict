[@zokugun/unidiff-strict](https://github.com/zokugun/node-unidiff-strict)
=========================================================================

[![MIT licensed](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![NPM Version](https://img.shields.io/npm/v/@zokugun/unidiff-strict.svg?colorB=green)](https://www.npmjs.com/package/@zokugun/unidiff-strict)
[![Donation](https://img.shields.io/badge/donate-ko--fi-green)](https://ko-fi.com/daiyam)
[![Donation](https://img.shields.io/badge/donate-liberapay-green)](https://liberapay.com/daiyam/donate)
[![Donation](https://img.shields.io/badge/donate-paypal-green)](https://paypal.me/daiyam99)

> Parse and apply unified diffs. Applies patches deterministically, reports rejected hunks, and provides TypeScript types for safety.

Features
--------

- Strict parsing of unified diff format. (No git/svn file operations, No multi-files)
- Deterministic application with clear rejection output.
- TypeScript types with ESM and CJS builds.
- Small footprint.

Installation
------------

```bash
npm add @zokugun/unidiff-strict
```

Quick Start
-----------

```typescript
import { applyUnidiff } from '@zokugun/unidiff-strict';

const source = 'line1\nline2\n';
const diff = `--- a/file\n+++ b/file\n@@ -1,2 +1,3 @@\n line1\n+added\n line2\n`;

// Apply directly from a diff string
const result = applyUnidiff(source, diff, { reject: true });
if(result.fails) {
    throw new Error(res.error);
}

console.log('patched:', res.value.output);
console.log('rejects:', res.value.reject);
```

API reference
-------------

- `applyUnidiff(source: string, diff: string | Unidiff, options: ApplyUnidiffOptions): Result<string | { output: string; reject: string }, string>`: Apply a `diff` (string or `Unidiff`) to `source`. Returns either the patched string or an object `{ output, reject }` when `options.reject` is true.
- `mergeUnidiff(diffs: Array<Unidiff | string>): DResult<Unidiff>`: Merge several unified-diffs into a single `Unidiff` structure.
- `parseUnidiff(source: string): Result<Unidiff, string>`: Returns a `Unidiff` structure from a unified-diff string.
- `stringifyUnidiff(diff: Unidiff): string`: Returns a unified-diff string from a `Unidiff` structure.

```typescript
type ApplyUnidiffOptions = {
	ignorePreviouslyApplied?: boolean;
	reject?: boolean;
};

type Unidiff = {
	hunks: Hunk[];
	newFile?: File;
	oldFile?: File;
};

type Hunk = {
	changes: Change[];
	newLength: number;
	newStart: number;
	oldLength: number;
	oldStart: number;
};

type Change = {
	kind: LineKind;
	text: string;
};

type LineKind = 'context' | 'deletion' | 'insertion';

type File = {
	name: string;
	timestamp?: string;
};
```

Contributions
-------------

Contributions are most welcome. Please:
- Open issues and feature requests under the repository discussions.
- Follow the [`CONTRIBUTING.md`](./CONTRIBUTING.md).

Donations
---------

Support this project by becoming a financial contributor.

<table>
    <tr>
        <td><img src="https://raw.githubusercontent.com/daiyam/assets/master/icons/256/funding_kofi.png" alt="Ko-fi" width="80px" height="80px"></td>
        <td><a href="https://ko-fi.com/daiyam" target="_blank">ko-fi.com/daiyam</a></td>
    </tr>
    <tr>
        <td><img src="https://raw.githubusercontent.com/daiyam/assets/master/icons/256/funding_liberapay.png" alt="Liberapay" width="80px" height="80px"></td>
        <td><a href="https://liberapay.com/daiyam/donate" target="_blank">liberapay.com/daiyam/donate</a></td>
    </tr>
    <tr>
        <td><img src="https://raw.githubusercontent.com/daiyam/assets/master/icons/256/funding_paypal.png" alt="PayPal" width="80px" height="80px"></td>
        <td><a href="https://paypal.me/daiyam99" target="_blank">paypal.me/daiyam99</a></td>
    </tr>
</table>

License
-------

Copyright &copy; 2026-present Baptiste Augrain

Licensed under the [MIT license](https://opensource.org/licenses/MIT).
