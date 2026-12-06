import {readdirSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
const roots=['src/demos','src/lessons'];
const files=roots.flatMap(base=>readdirSync(base,{withFileTypes:true})
  .filter(entry=>entry.isDirectory()).map(entry=>entry.name).sort()
  .flatMap(dir=>readdirSync(join(base,dir)).sort()
    .filter(file=>/\.test\.[jt]s$/.test(file)).map(file=>join(base,dir,file))));
if (!files.length) throw Error('No model tests found');
const r=spawnSync(process.execPath,['--import','tsx','--test',...files],{stdio:'inherit'});
if (r.error) throw r.error;
process.exitCode=r.status ?? 1;
