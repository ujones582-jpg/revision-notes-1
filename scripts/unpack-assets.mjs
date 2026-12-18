import { readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const parts = readdirSync('.asset-parts').filter(x => x.startsWith('part-')).sort();
if (!parts.length) throw new Error('Missing original APStudy assets');
const archive = Buffer.concat(parts.map(x => readFileSync('.asset-parts/' + x)));
const result = spawnSync('tar', ['-xzf', '-'], {input: archive, encoding: 'utf8'});
if (result.status !== 0) throw new Error(result.stderr || String(result.error));
console.log('Restored original APStudy fonts and illustrations.');
