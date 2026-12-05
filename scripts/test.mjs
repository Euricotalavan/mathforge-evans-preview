import {readdirSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
const base='src/demos';
const files=readdirSync(base).sort().flatMap(dir=>readdirSync(join(base,dir)).sort().filter(file=>file.endsWith('.test.ts')).map(file=>join(base,dir,file)));
if (!files.length) throw Error('No model tests found');
const r=spawnSync(process.execPath,['--import','tsx','--test',...files],{stdio:'inherit'});
if (r.error) throw r.error;
process.exitCode=r.status ?? 1;
