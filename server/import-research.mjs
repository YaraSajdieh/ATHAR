import {readFile,writeFile} from 'node:fs/promises';
import {compileResearchKnowledge,validateResearchKnowledge} from './research-knowledge.mjs';

const [masterPath,sourcePath,outPath]=process.argv.slice(2);
if(!masterPath||!sourcePath||!outPath)
 throw Error('Usage: node server/import-research.mjs MASTER_JSON SOURCES_JSON OUTPUT_JSON');
const read=async path=>JSON.parse(await readFile(path,'utf8'));
const [master,registry,local,checks]=await Promise.all([
 read(masterPath),read(sourcePath),read(new URL('./knowledge.json',import.meta.url)),read(new URL('./research-source-checks.json',import.meta.url))
]);
const index=compileResearchKnowledge(master,registry,checks);
validateResearchKnowledge(index,local.readiness.catalog);
await writeFile(outPath,JSON.stringify(index)+'\n');
console.log(JSON.stringify(index.stats));
