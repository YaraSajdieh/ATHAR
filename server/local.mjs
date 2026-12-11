import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';

// The generated Cloudflare ESM bundle also runs on Node’s web APIs.
const bundle=await readFile(new URL('../dist/server/index.js',import.meta.url));
const {default:worker}=await import('data:text/javascript;base64,'+bundle.toString('base64'));
const port=Number(process.env.PORT||3000);
const configuredOrigin=process.env.PUBLIC_ORIGIN||
 (process.env.REPLIT_DEV_DOMAIN?'https://'+process.env.REPLIT_DEV_DOMAIN:'');
const publicOrigin=configuredOrigin?new URL(configuredOrigin).origin:null;
const runtime={
 GEMINI_API_KEY:process.env.GEMINI_API_KEY,
 GEMINI_MODEL:process.env.GEMINI_MODEL,
 GEMINI_FALLBACK_MODEL:process.env.GEMINI_FALLBACK_MODEL,
 GEMINI_SEARCH_MODEL:process.env.GEMINI_SEARCH_MODEL
};

createServer(async (request,response)=>{
 try {
  const url=new URL(request.url,publicOrigin||'http://'+(request.headers.host||'localhost:'+port));
  const headers=new Headers(request.headers);
  // Do not allow callers to supply a spoofed rate-limit identity.
  headers.set('cf-connecting-ip',request.socket.remoteAddress||'local');
  const options={method:request.method,headers};
  if(!['GET','HEAD'].includes(request.method)){
   options.body=Readable.toWeb(request);
   options.duplex='half';
  }
  const result=await worker.fetch(new Request(url,options),runtime);
  response.writeHead(result.status,Object.fromEntries(result.headers));
  if(result.body)await pipeline(Readable.fromWeb(result.body),response);
  else response.end();
 }catch{
  if(!response.headersSent)response.writeHead(500,{'content-type':'text/plain; charset=utf-8'});
  response.end('Unable to complete this request.');
 }
}).listen(port,'0.0.0.0',()=>console.log('ATHAR listening on port '+port));
