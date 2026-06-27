import process from 'node:process';
import fse from '@zokugun/fs-extra-plus/sync';
import { xtry } from '@zokugun/xtry/sync';
import { expect, it } from 'vitest';
import YAML from 'yaml';
import { mergeUnidiff, parseUnidiff } from '../src/index.js';

const DEBUG = process.env.DEBUG === '1' || process.env.DEBUG === 'true' || process.env.DEBUG === 'on';
const ROOT = fse.join('.', 'test', 'fixtures', 'merge');

const files = fse.walk(ROOT, {
	absolute: true,
	onlyFiles: true,
	collect: true,
	filter: (item) => item.path.endsWith('.yml'),
});

if(files.fails) {
	throw files.error;
}

for(const file of files.value) {
	const name = fse.leafName(file.path, 1);

	it(name, () => {
		const content = fse.readFile(file.path, 'utf8');
		if(content.fails) {
			throw content.error;
		}

		const document = xtry(() => YAML.parse(content.value) as unknown);
		if(document.fails) {
			throw document.error;
		}

		const { input, output, error } = document.value as {
			input: string[];
			output?: string;
			error?: string;
		};

		const result = mergeUnidiff(input);

		if(error) {
			try {
				expect(result.fails).to.be.true;

				expect(result.error).to.eql(error);
			}
			catch (error) {
				if(DEBUG) {
					console.log(YAML.stringify(result, { aliasDuplicateObjects: false }));
				}

				throw error;
			}
		}
		else {
			try {
				expect(result.fails).to.be.false;

				const expected = parseUnidiff(output!);
				expect(expected.fails).to.be.false;

				expect(result.value).to.eql(expected.value);
			}
			catch (error) {
				if(DEBUG) {
					console.log(YAML.stringify(result, { aliasDuplicateObjects: false }));
				}

				throw error;
			}
		}
	});
}
