import {readdir} from "node:fs/promises";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
async function scan(dir){for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())await scan(p);else if(/\.m?js$/.test(p)){const r=spawnSync(process.execPath,["--check",p],{stdio:"inherit"});if(r.status!==0)process.exit(r.status||1);}}}
for(const dir of ["src","public","scripts","tests"])await scan(dir);
console.log("JavaScript syntax checks passed.");
