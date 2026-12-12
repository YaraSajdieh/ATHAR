import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { reserveProvider, meteredProviderFetch, providerState } from './assistant-reliability.mjs';

const create=await readFile(new URL('../drizzle/0000_assistant_provider_usage.sql',import.meta.url),'utf8');
const model='gemini-3.5-flash-lite';
function localD1(t){
 const sqlite=new DatabaseSync(':memory:');
 sqlite.exec(create);
 t.after(()=>sqlite.close());
 const prepare=sql=>({bind:(...args)=>({
  run:async()=>({meta:sqlite.prepare(sql).run(...args)}),
  first:async()=>sqlite.prepare(sql).get(...args)
 })});
 return {prepare,batch:async statements=>Promise.all(statements.map(statement=>statement.run()))};
}

test('Shared SQL counters hold at two concurrent leases and twelve starts in a rolling minute',async t=>{
 const db=localD1(t), a=providerState({}), b=providerState({});
 const now=Date.parse('2026-12-12T18:00:00Z');
 const [first,second]=await Promise.all([reserveProvider(a,db,model,700,now),reserveProvider(b,db,model,700,now)]);
 await assert.rejects(reserveProvider(a,db,model,700,now),/busy/);
 await Promise.all([first(),second()]);
 for(let i=0;i<10;i++)await (await reserveProvider(i%2?a:b,db,model,700,now))();
 await assert.rejects(reserveProvider(b,db,model,700,now+59_000),error=>error.diagnostic==='provider_budget');
 const next=await reserveProvider(a,db,model,700,now+60_001);
 await next();
});
test('Shared daily and token caps are applied per model and reset at Pacific midnight',async t=>{
 const db=localD1(t), first=providerState({}), second=providerState({});
 const start=Date.parse('2026-12-12T08:00:00Z');
 const statement=db.prepare('INSERT INTO athar_provider_usage VALUES(?,?,?,?,?,?)');
 for(let i=0;i<480;i++)await statement.bind('seed-'+i,model,start+i*75_000,'2026-12-12',601,0).run();
 const almostMidnight=start+86_390_000;
 await assert.rejects(reserveProvider(first,db,model,700,almostMidnight),
  error=>error.diagnostic==='daily_budget'&&error.retryAfter===10);
 await (await reserveProvider(second,db,'gemini-3.1-flash-lite',700,almostMidnight))();
 await (await reserveProvider(first,db,model,120_000,start+86_400_000))();
 await assert.rejects(reserveProvider(second,db,model,90_000,start+86_400_001),error=>error.diagnostic==='provider_budget');
 await (await reserveProvider(second,db,model,90_000,start+86_460_001))();
});
test('A real abort signal ends a hung provider call before the lease is reused',async t=>{
 const env={GEMINI_API_KEY:'synthetic'};
 const client={ip:'visitor',attempts:[]};
 const keepAlive=setInterval(()=>{},1000);t.after(()=>clearInterval(keepAlive));
 t.mock.method(globalThis,'fetch',async (url,{signal})=>new Promise((resolve,reject)=>{
  signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
 }));
 await assert.rejects(meteredProviderFetch(model,'https://provider.test',{signal:AbortSignal.timeout(20),body:'{}'},
  env,client,'writer',300),{name:'TimeoutError'});
 assert.deepEqual(client.attempts,[{model,stage:'writer',outcome:'timeout'}]);
 assert.equal(providerState(env).active,0);
});
test('HTTP Retry-After persists across states without retaining the error body',async t=>{
 const budget=localD1(t), env={ATHAR_PROVIDER_BUDGET:budget};
 const client={ip:'first',attempts:[]};
 t.mock.method(globalThis,'fetch',async()=>Response.json({error:{details:[{retryDelay:'40s'}]}},
  {status:429,headers:{'retry-after':new Date(Date.now()+95_000).toUTCString()}}));
 await meteredProviderFetch(model,'https://provider.test',{body:'{}'},env,client,'writer',300);
 const hold=client.attempts[0].retryAfter;
 assert(hold>=90&&hold<=95);
 await assert.rejects(reserveProvider(providerState({}),budget,model,500,Date.now()),
  error=>error.diagnostic==='provider_cooldown'&&error.retryAfter>=89);
});
