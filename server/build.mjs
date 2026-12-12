import {validateAssistantKnowledge} from './assistant-retrieval.mjs';
import {validateResearchKnowledge} from './research-knowledge.mjs';
import {validateGoldenDataset} from './assistant-conversation.mjs';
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
const research=JSON.parse(await readFile('server/research-knowledge.json','utf8'));
validateResearchKnowledge(research,knowledge.readiness.catalog);
const golden=JSON.parse(await readFile('server/conversation/ATHAR_Golden_Dataset.json','utf8'));
validateGoldenDataset(golden,knowledge);
const modules=['dist/assistant-facts.js','server/assistant-retrieval.mjs','server/assistant-package-retrieval.mjs',
 'server/assistant-search.mjs','server/assistant-hybrid.mjs','server/assistant-conversation.mjs',
 'server/assistant-reliability.mjs','server/worker.mjs'];
const code=await Promise.all(modules.map(async path=>{
 const source=await readFile(path,'utf8');
 return path==='server/worker.mjs'?source:source.replace(/^export /gm,'');
}));
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js',
 `const ASSETS=${JSON.stringify(assets)};\nconst KNOWLEDGE=${JSON.stringify(knowledge)};\n`+
 `const RESEARCH_KNOWLEDGE=${JSON.stringify(research)};\nconst GOLDEN_CONVERSATIONS=${JSON.stringify(golden)};\n`+code.join('\n'));
