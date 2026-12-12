// Only timestamps, model IDs and quota counters are shared between isolates.
const providerLimits={
 'gemini-3.5-flash-lite':{rpm:12,rpd:480,tpm:200_000},
 'gemini-3.1-flash-lite':{rpm:12,rpd:480,tpm:200_000}
};
const conservativeLimits={rpm:5,rpd:18,tpm:100_000};
const providerStates=new WeakMap();
const providerDayFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',
 year:'numeric',month:'2-digit',day:'2-digit'});
const generationAttempts=4;
function providerPacificDay(now){
 const parts=Object.fromEntries(providerDayFormat.formatToParts(now).map(({type,value})=>[type,value]));
 return parts.year+'-'+parts.month+'-'+parts.day;
}
function providerNextDay(now){
 const next=new Date(Date.parse(providerPacificDay(now)+'T00:00:00Z')+86_400_000);
 const seven=next.getTime()+7*3_600_000;
 return providerPacificDay(seven)===next.toISOString().slice(0,10)?seven:seven+3_600_000;
}
function providerWait(response,fallback=30,now=Date.now()){
 const value=response.headers.get('retry-after');
 const delay=value&&/^\d+$/.test(value)?Number(value):value?(Date.parse(value)-now)/1000:NaN;
 return Number.isFinite(delay)?Math.min(86_400,Math.max(1,Math.ceil(delay))):fallback;
}
function providerFailure(reason,seconds=1,status){
 return Object.assign(new Error('busy'),{diagnostic:reason,retryAfter:seconds,...(status?{providerStatus:status}:{})});
}
export function providerState(env){
 let state=providerStates.get(env);
 if(!state){
  state={active:0,waiters:[],usage:new Map(),cooldowns:new Map(),clients:new Map(),cleanupAt:0};
  providerStates.set(env,state);
 }
 return state;
}
function fillProviderSlot(state){
 state.active++;
 return ()=>{
  state.active--;
  state.waiters.shift()?.ready();
 };
}
function providerSlot(state,signal){
 signal?.throwIfAborted();
 if(state.active<2)return Promise.resolve(fillProviderSlot(state));
 if(state.waiters.length>=8)return Promise.reject(providerFailure('provider_queue'));
 return new Promise((resolve,reject)=>{
  function clear(){
   clearTimeout(timer);
   signal?.removeEventListener('abort',aborted);
   const index=state.waiters.indexOf(waiter);
   if(index>=0)state.waiters.splice(index,1);
  }
  function aborted(){clear();reject(signal.reason);}
  const waiter={ready(){clear();resolve(fillProviderSlot(state));}};
  const timer=setTimeout(()=>{clear();reject(providerFailure('provider_queue'));},400);
  signal?.addEventListener('abort',aborted,{once:true});
  state.waiters.push(waiter);
 });
}
const reserveProviderSQL=`
 INSERT OR IGNORE INTO athar_provider_usage (id,model,started_ms,provider_day,tokens,lease_until_ms)
 SELECT ?1,?2,?3,?4,?5,?6
 WHERE NOT EXISTS (SELECT 1 FROM athar_provider_cooldown WHERE model=?2 AND until_ms>?3)
 AND (SELECT COUNT(*) FROM athar_provider_usage WHERE model=?2 AND started_ms>?7)<?8
 AND (SELECT COALESCE(SUM(tokens),0) FROM athar_provider_usage WHERE model=?2 AND started_ms>?7)+?5<=?9
 AND (SELECT COUNT(*) FROM athar_provider_usage WHERE model=?2 AND provider_day=?4)<?10
 AND (SELECT COUNT(*) FROM athar_provider_usage WHERE model=?2 AND lease_until_ms>?3)<2`;
const extendProviderHoldSQL=`
 INSERT INTO athar_provider_cooldown(model,until_ms) VALUES(?,?)
 ON CONFLICT(model) DO UPDATE SET until_ms=MAX(until_ms,excluded.until_ms)`;

async function holdProvider(state,db,model,until){
 state.cooldowns.set(model,Math.max(until,state.cooldowns.get(model)||0));
 if(db)await db.prepare(extendProviderHoldSQL).bind(model,until).run();
}
export async function reserveProvider(state,db,model,tokens,now){
 const day=providerPacificDay(now), limits=providerLimits[model]||conservativeLimits;
 const id=crypto.randomUUID();
 const localHold=state.cooldowns.get(model)||0;
 if(localHold>now)throw providerFailure('provider_cooldown',Math.ceil((localHold-now)/1000));
 if(db){
  const reserved=await db.prepare(reserveProviderSQL)
   .bind(id,model,now,day,tokens,now+25_000,now-60_000,limits.rpm,limits.tpm,limits.rpd).run();
  if(!reserved.meta?.changes){
   const hold=await db.prepare('SELECT until_ms FROM athar_provider_cooldown WHERE model=?').bind(model).first();
   if(hold?.until_ms>now)throw providerFailure('provider_cooldown',Math.ceil((hold.until_ms-now)/1000));
   const today=await db.prepare('SELECT COUNT(*) AS used FROM athar_provider_usage WHERE model=? AND provider_day=?').bind(model,day).first();
   const daily=today?.used>=limits.rpd;
   throw providerFailure(daily?'daily_budget':'provider_budget',daily?Math.ceil((providerNextDay(now)-now)/1000):1);
  }
  if(now>=state.cleanupAt){
   state.cleanupAt=now+3_600_000;
   try{
    await db.batch([
     db.prepare('DELETE FROM athar_provider_usage WHERE started_ms<?').bind(now-172_800_000),
     db.prepare('DELETE FROM athar_provider_cooldown WHERE until_ms<=?').bind(now)
    ]);
   }catch{/* Old counters are outside all active windows. */}
  }
  return ()=>db.prepare('UPDATE athar_provider_usage SET lease_until_ms=0 WHERE id=?').bind(id).run();
 }
 const rows=(state.usage.get(model)||[]).filter(row=>row.day===day||row.started>now-60_000);
 const recent=rows.filter(row=>row.started>now-60_000);
 const daily=rows.filter(row=>row.day===day).length>=limits.rpd;
 if(daily||recent.length>=limits.rpm||recent.reduce((sum,row)=>sum+row.tokens,0)+tokens>limits.tpm)
  throw providerFailure(daily?'daily_budget':'provider_budget',daily?Math.ceil((providerNextDay(now)-now)/1000):1);
 state.usage.set(model,[...rows,{day,tokens,started:now}]);
 return ()=>{};
}
function providerClientAllowance(state,client,now){
 const entries=[[client.ip,12]];
 if(client.browser)entries.push([client.ip+'|'+client.browser,8]);
 if(state.clients.size>2048)for(const [key,row] of state.clients)if(row.end<=now)state.clients.delete(key);
 if(state.clients.size>=4096&&entries.some(([key])=>!state.clients.has(key)))throw providerFailure('client_budget',30);
 const buckets=entries.map(([key,cap])=>{
  let row=state.clients.get(key);
  if(!row||row.end<=now){row={end:now+60_000,count:0};state.clients.set(key,row);}
  if(row.count>=cap)throw providerFailure('client_budget',Math.ceil((row.end-now)/1000));
  return row;
 });
 for(const row of buckets)row.count++;
 return ()=>{for(const row of buckets)row.count--;};
}
function budgetDeadline(promise,signal){
 const timer=AbortSignal.timeout(1600);
 const deadline=signal?AbortSignal.any([signal,timer]):timer;
 return new Promise((resolve,reject)=>{
  const stop=()=>reject(deadline.reason);
  if(deadline.aborted)stop();
  else deadline.addEventListener('abort',stop,{once:true});
  promise.then(resolve,reject).finally(()=>deadline.removeEventListener('abort',stop));
 });
}
const providerBytes=new TextEncoder();
async function recordProviderStatus(response,state,db,model,attempt){
 const status=response.status,now=Date.now();
 if(status!==429&&status!==404&&status<500)return;
 let wait=providerWait(response,status===429?60:status===404?300:20,now);
 let daily=false;
 if(status===429){
  const body=await response.clone().json().catch(()=>null);
  const details=Array.isArray(body?.error?.details)?body.error.details:[];
  const violations=details.flatMap(item=>Array.isArray(item?.violations)?item.violations:[]);
  daily=violations.some(item=>/per.?day|daily|requests.?per.?day/i.test((item?.quotaId||'')+' '+(item?.quotaMetric||'')))||
   /quota.{0,110}(?:per day|daily)|(?:per.day|daily).{0,50}quota/i.test(String(body?.error?.message||''));
  for(const item of details){
   const delay=String(item?.retryDelay||'').match(/^(\d+(?:\.\d+)?)s$/);
   if(delay)wait=Math.max(wait,Math.min(86_400,Math.ceil(Number(delay[1]))));
  }
 }
 if(daily)wait=Math.max(wait,Math.ceil((providerNextDay(now)-now)/1000));
 if(status===429){attempt.diagnostic=daily?'daily_quota':'provider_quota';attempt.retryAfter=wait;}
 await holdProvider(state,db,model,now+wait*1000);
}
export async function meteredProviderFetch(model,url,init,env,client,stage,maxOutput){
 if(client?.attempts.length>=generationAttempts)throw providerFailure('turn_budget');
 const state=providerState(env),db=env.ATHAR_PROVIDER_BUDGET;
 const release=await providerSlot(state,init.signal);
 let refund,lease,sent=false;
 try{
  if(client.attempts.length>=generationAttempts)throw providerFailure('turn_budget');
  init.signal?.throwIfAborted();
  const now=Date.now();
  refund=providerClientAllowance(state,client,now);
  // Bytes are a conservative estimate for this text-only payload, with headroom for output.
  const tokens=providerBytes.encode(init.body||'').byteLength+maxOutput+512;
  const reservation=reserveProvider(state,db,model,tokens,now);
  try{lease=db?await budgetDeadline(reservation,init.signal):await reservation;}
  catch(error){
   if(error.message==='busy')throw error;
   // If the operation completes after the caller leaves, release its idle lease.
   if(db)reservation.then(dispose=>dispose()).catch(()=>{});
   throw providerFailure('provider_budget_unavailable',15);
  }
  init.signal?.throwIfAborted();
  const attempt={model,stage};
  client.attempts.push(attempt);
  sent=true;
  let response;
  try{response=await fetch(url,init);}
  catch(error){
   const reason=init.signal?.aborted?init.signal.reason:error;
   attempt.outcome=reason?.name==='TimeoutError'?'timeout':'transport';
   if(reason?.name!=='AbortError')await budgetDeadline(holdProvider(state,db,model,Date.now()+15_000)).catch(()=>{});
   throw reason;
  }
  attempt.status=response.status;
  await budgetDeadline(recordProviderStatus(response,state,db,model,attempt)).catch(()=>{});
  return response;
 }finally{
  if(!sent)refund?.();
  try{if(lease)await budgetDeadline(Promise.resolve(lease()));}catch{/* A lease also expires on its own. */}
  release();
 }
}
function providerTrace(client){
 return {generationCalls:client.attempts.length,attempts:client.attempts.map(attempt=>({...attempt})),
  budgetScope:client.sharedBudget?'site':'process'};
}
