import process from 'node:process';
import fse from '@zokugun/fs-extra-plus/sync';
import { xtry } from '@zokugun/xtry/sync';
import { expect, it } from 'vitest';
import YAML from 'yaml';
import { applyUnidiff, type ApplyUnidiffOptions } from '../src/index.js';

const DEBUG = process.env.DEBUG === '1' || process.env.DEBUG === 'true' || process.env.DEBUG === 'on';
const ROOT = fse.join('.', 'test', 'fixtures', 'apply');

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

		const { source, diff, merged, error, options, reject } = document.value as { source: string; diff: string; merged?: string; error?: string; options?: ApplyUnidiffOptions; reject?: string };

		const result = applyUnidiff(source, diff, options);

		if(error) {
			try {
				expect(result.fails).to.be.true;

				expect(result.error).to.eql(error);
			}
			catch (error) {
				if(DEBUG) {
					console.log(YAML.stringify(result));
				}

				throw error;
			}
		}
		else {
			try {
				expect(result.fails).to.be.false;

				if(options?.reject) {
					const value = result.value! as { output: string; reject: string };
					expect(value.output).to.eql(merged);

					if(reject) {
						expect(value.reject).to.eql(reject);
					}
				}
				else {
					expect(result.value).to.eql(merged);
				}
			}
			catch (error) {
				if(DEBUG) {
					console.log(YAML.stringify(result));
				}

				throw error;
			}
		}
	});
}
