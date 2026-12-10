import {validateAssistantKnowledge} from './assistant-retrieval.mjs';
import {readFile, readdir, mkdir, writeFile} from 'node:fs/promises';
import {extname} from 'node:path';

const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp'};
const assets={};
async function collect(dir='dist',prefix=''){
 for(const entry of await readdir(dir,{withFileTypes:true})){
  if(entry.name==='server')continue;
  const path=prefix+'/'+entry.name;
  if(entry.isDirectory())await collect(dir+'/'+entry.name,path);
  else {
   const type=types[extname(entry.name)];
   if(!type)throw new Error('Unsupported static asset: '+path);
   assets[path]=[type,(await readFile(dir+'/'+entry.name)).toString('base64')];
  }
 }
}
await collect();
const knowledge=JSON.parse(await readFile('server/knowledge.json','utf8'));
validateAssistantKnowledge(knowledge);
const assistant=(await readFile('server/assistant-retrieval.mjs','utf8')).replace(/^export /gm,'');
const facts=(await readFile('dist/assistant-facts.js','utf8')).replace(/^export /gm,'');
const grounding=(await readFile('server/assistant-grounding.mjs','utf8')).replace(/^export /gm,'');
const worker=await readFile('server/worker.mjs','utf8');
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js',
 `const ASSETS=${JSON.stringify(assets)};\nconst KNOWLEDGE=${JSON.stringify(knowledge)};\n`+facts+assistant+grounding+worker);
