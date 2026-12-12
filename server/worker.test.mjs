import test,{beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=await readFile(new URL('../dist/server/index.js',import.meta.url),'utf8');
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const origin='https://athar.test';
let fixtureKey;
beforeEach(()=>{fixtureKey={GEMINI_API_KEY:'fixture-only'};});
let last=0;
const call=(turns,env=fixtureKey,options={})=>worker.fetch(new Request(origin+'/api/assistant',{
 method:'POST',
 headers:{origin,'content-type':'application/json','cf-connecting-ip':options.ip||'fixture-'+(++last)},
 body:JSON.stringify({lang:'ar',turns,...options.body})
}),env);
const provider=value=>Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(value)}]}}]});
function providerPayload(init){
 const prompt=JSON.parse(init.body);
 return {prompt,data:JSON.parse(prompt.contents[0].parts[0].text)};
}
function verifiedMock(init,routing={},plan={}){
 const {prompt,data}=providerPayload(init);
 if(prompt.tools?.length)return provider({});
 if(data.evidence){
  plan.observe?.(data);
  return provider({parts:plan.write?plan.write(data):data.evidence.map(fact=>fact.scope==='suggestion'?
   {ref:fact.id,wording:0}:{ref:fact.id,lines:fact.lines})});
 }
 if(data.parts)return provider({accepted:plan.verify?plan.verify(data):data.parts.map(part=>part.index)});
 return provider({variant:'none',category:'none',query:'',...routing});
}
function model(t,route={},observe){
 t.mock.method(globalThis,'fetch',async (url,request)=>{
  assert.match(url,/generativelanguage\.googleapis\.com/);
  if(request.method!=='POST')return Response.json({name:'models/'+url.split('/').at(-1),supportedGenerationMethods:['generateContent']});
  return verifiedMock(request,route,{observe});
 });
}
const scenarios=[
 ['كم تكلفة تجديد الهوية؟',{intent:'fee',service:'identity',variant:'renew'},/هويتك ضايعة.*تالفة.*قديمة/u,null],
 ['فقدت هويتي، شو أعمل؟',{intent:'lost',service:'identity',variant:'lost'},/محضر بأقرب مركز شرطة/,/MergedLegislations/],
 ['كيف أستعيد شهادة ميلاد مفقودة في غزة؟',{intent:'lost',service:'birth',variant:'duplicate'},/إذا فقدت النسخة/,/SEQ_ID=21/],
 ['عندي اختلاف بالاسم بين وثيقتين، كيف أتصرف؟',{intent:'mismatch',service:'none'},/الجهتين المصدرتين/,/MergedLegislations/],
 ['هل بتقدر تفحص صورة وثيقة؟',{intent:'analysis',service:'none'},/غير متصل/,null],
 ['اريد بيانات هوية أختي',{intent:'family_private',service:'family'},/محجوبة/,null],
 ['What are the fees for a standard passport renewal in Gaza?',{intent:'fee',service:'passport',variant:'renew'},/35 JOD/,/SEQ_ID=40/],
 ['كم مدة إصدار الجواز؟',{intent:'duration',service:'passport'},/جواز لأول مرة/u,null]
];
for(const [question,route,answer,url] of scenarios){
 test(question,async t=>{
  model(t,route);
  const res=await call([question],fixtureKey,{body:{lang:question.startsWith('What')?'en':'ar'}});
  assert.equal(res.status,200);
  const result=await res.json();
  assert.match(result.blocks.map(b=>b.text).join('\n'),answer);
  if(url){const source=result.sources.find(s=>url.test(s.url));assert.ok(source);assert.match(source.verifiedAt,/^2026-12-10$/);}
  else assert.equal(result.sources.length,0);
 });
}
test('Follow-up passes context, redacts ID-like data and ignores extra metadata',async t=>{
 model(t,{intent:'fee',service:'identity',variant:'damaged'},data=>{
  assert.equal(data.focus.service,'identity');
  assert.equal(data.focus.variant,'damaged');
  assert.match(data.conversation[1],/\[redacted\]/);
  assert(!JSON.stringify(data).includes('fileContents'));
 });
 const res=await call(['هويتي تلفت','طيب قديش؟ 123456789'],fixtureKey,{body:{context:{service:'identity',variant:'damaged',intent:'lost',jurisdiction:'gaza'},fileContents:'private'}});
 assert.match((await res.json()).blocks[0].text,/7 دينار/);
});
for(const [text,intent] of [['شو الوثائق اللي قربت تنتهي عندي؟','expiry'],['شو المعاملات اللي لسه ما خلصتها؟','plans'],['شو عندي تذكيرات؟','reminders'],['شو ناقصني عشان أجهز معاملتي؟','readiness']]){
 test('Returns read-only intent: '+intent,async t=>{
  model(t,{intent,service:'none'});
  const result=await (await call([text])).json();
  assert.equal(result.route.intent,intent);
  assert.deepEqual(result.requiredCategories,[]);
 });
}
test('No key returns grounded fallback and preserves app routes',async()=>{
 const reply=await call(['ضاع جوازي وأنا خارج فلسطين'],{});
 assert.equal(reply.status,200);
 const fallback=await reply.json();
 assert.equal(fallback.reason,'unconfigured');
 assert.equal(fallback.route.record,'PASS-005');
 assert.equal((await call([],{}, {body:{mode:'models'}})).status,503);
 for(const path of ['/','/assistant','/dashboard/','/documents','/readiness','/login','/app.js','/styles.css']){
  assert.equal((await worker.fetch(new Request(origin+path),{})).status,200);
 }
 assert.equal((await worker.fetch(new Request(origin+'/server/index.js'),{})).status,404);
});
test('Provider failures leave knowledge available and the coarse request guard has a bounded Retry-After',async t=>{
 t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:500}));
 assert.equal((await (await call(['سؤال'])).json()).reason,'unavailable');
 for(let i=0;i<120;i++)assert.equal((await call(['كيف اجدد هويتي؟'],fixtureKey,{ip:'rate-window'})).status,200);
 const capped=await call(['كيف اجدد هويتي؟'],fixtureKey,{ip:'rate-window'});
 assert.equal(capped.status,429);
 assert(Number(capped.headers.get('retry-after'))<=60);
 assert.equal((await call(['x'.repeat(901)])).status,400);
});

test('Jordan travel question returns target and readiness, not the general plan list',async t=>{
 model(t,{intent:'readiness',service:'travel',target:'الأردن'},data=>{
  assert.equal(data.previous.target,'الأردن');
 });
 const result=await (await call(['شو ناقصني عشان أجهز للسفر إلى الأردن؟'],fixtureKey,{
  body:{context:{intent:'readiness',service:'travel',target:'الأردن'}}
 })).json();
 assert.equal(result.route.target,'الأردن');
 assert.equal(result.route.intent,'readiness');
});

test('Plan priority checks expiry on the planned day and keeps raw fields away from Gemini',async t=>{
 const {calendarDays,preparationFacts}=await import('data:text/javascript;base64,'+
  Buffer.from(await readFile(new URL('../dist/assistant-facts.js',import.meta.url))).toString('base64'));
 assert.equal(calendarDays('2026-03-29','2026-03-28'),1);
 assert.equal(calendarDays('2026-02-29','2026-02-28'),null);
 const rows=[
  {completed:true,document:true,verification:false,expiryOffsets:[18]},
  {completed:false,document:false,verification:true,expiryOffsets:[]},
  {completed:false,document:true,verification:false,expiryOffsets:[]}
 ];
 const facts=preparationFacts({planDays:18,rows});
 assert.equal(facts.completion,33);
 assert.deepEqual(facts.rows.map(r=>r.status),['expires_by_plan','official','missing']);
 t.mock.method(globalThis,'fetch',async (url,init)=>{
  const sent=JSON.parse(init.body).contents[0].parts[0].text;
  assert(!sent.includes('TEST_PRIVATE_PASSPORT_TITLE'));
  assert(!sent.includes('expiryOffsets'));
  assert.match(sent,/expires_by_plan/);
  return Response.json({candidates:[{content:{parts:[{text:'{"priority":"expires_by_plan"}'}]}}]});
 });
 const body={mode:'prioritize',anonymousConsent:false,planDays:18,rows:rows.map(r=>({...r,title:'TEST_PRIVATE_PASSPORT_TITLE'}))};
 assert.equal((await call([],fixtureKey,{body})).status,403);
 const res=await call([],fixtureKey,{body:{...body,anonymousConsent:true}});
 assert.equal(res.status,200);
 assert.deepEqual(await res.json(),{priority:'expires_by_plan',model:'gemini-3.5-flash-lite',completion:33,remaining:2});
});

test('Priority follow-up remains a readiness question on the same named plan',async t=>{
 model(t,{intent:'procedure',service:'travel',target:'الأردن'});
 const result=await (await call(['طيب إيش أهم إشي أعمله قبل السفر؟'],fixtureKey,{
  body:{context:{intent:'readiness',service:'travel',target:'الأردن'}}
 })).json();
 assert.equal(result.route.intent,'readiness');
});

test('Concurrent duplicate requests share one model call',async t=>{
 let count=0;
 t.mock.method(globalThis,'fetch',async()=>{
  count++;
  await new Promise(resolve=>setTimeout(resolve,20));
  return Response.json({candidates:[{content:{parts:[{text:'{"intent":"fee","service":"identity","variant":"damaged"}'}]}}]});
 });
 const options={ip:'same-visitor',body:{requestId:'same-request-id-123456'}};
 const responses=await Promise.all([call(['كم رسوم بدل تالف؟'],fixtureKey,options),call(['كم رسوم بدل تالف؟'],fixtureKey,options)]);
 assert.equal(count,1);
 assert.deepEqual(await responses[0].json(),await responses[1].json());
});

test('Readiness catalog is served without the Gemini secret',async()=>{
 const res=await worker.fetch(new Request(origin+'/readiness-knowledge.json'),{});
 assert.equal(res.status,200);
 const data=await res.json();
 assert.equal(data.catalog.length,30);
 assert.equal(data.researchRecords,30);
});
test('Contextual Palestinian Arabic fee question uses the selected jurisdiction',async t=>{
 model(t,{intent:'fee',service:'passport',variant:'renew'},prompt=>{
  assert.ok(!JSON.stringify(prompt).includes('private-plan-id'));
 });
 for(const jurisdiction of ['gaza','west_bank','abroad']){
  const response=await call(['طيب قديش بتكلّف المعاملة؟'],fixtureKey,{body:{
   context:{record:'PASS-002',jurisdiction,plan:'private-plan-id'}
  }});
  assert.equal(response.status,200);
  const data=await response.json();
  assert.equal(data.route.jurisdiction,jurisdiction);
  assert.equal(data.route.record,'PASS-002');
  assert.equal(data.blocks.some(b=>/(?:^|\D)35 (?:دينار|JOD)/.test(b.text)),jurisdiction==='gaza');
 }
});

test('Explicit jurisdiction overrides the linked plan and guards standalone answers',async t=>{
 model(t,{intent:'fee',service:'passport',variant:'renew'});
 for(const context of [{record:'PASS-002',jurisdiction:'gaza'},null]){
  const res=await call(['طيب بالضفة الغربية قديش رسوم تجديد الجواز؟'],fixtureKey,{body:{context}});
  assert.equal(res.status,200);
  const answer=await res.json();
  assert.equal(answer.route.jurisdiction,'west_bank');
  assert.equal(answer.route.record,'PASS-002');
  assert.doesNotMatch(answer.blocks.map(b=>b.text).join(' '),/35/);
 }
});
test('Hybrid generation receives scoped evidence and excludes private records',async t=>{
 const prompts=[];
 model(t,{},data=>prompts.push(data));
 const response=await call(['كم رسوم تجديد الجواز في غزة؟ AB12345678'],fixtureKey,{
  body:{wallet:'private-wallet',documents:['private-document'],context:{plan:'private-plan'}}
 });
 const answer=await response.json();
 assert.equal(answer.mode,'gemini');
 assert.equal(answer.composition,'hybrid');
 assert.match(JSON.stringify(prompts[0].evidence),/35/);
 assert.doesNotMatch(JSON.stringify(prompts),/private-wallet|private-document|private-plan|AB12345678/);
 assert.ok(answer.sources.some(source=>source.fields.includes('fee')));
});
const licenceOfficeQuestion='رخصة القيادة تالفة بالضفة، وين أقدم على بدل تالف؟';
test('Missing exact facts still allow reviewed Gemini guidance when Search is off',async t=>{
 const advice='للاستفسار عن بدل تالف، تواصل مع وزارة النقل والمواصلات الفلسطينية. اسأل أي مكتب يستقبل معاملتك في محافظتك، وهل تحتاج موعدًا قبل الزيارة.';
 t.mock.method(globalThis,'fetch',async (url,init)=>{
  const {prompt,data}=providerPayload(init);
  assert.equal(prompt.tools,undefined);
  if(data.evidence){
   assert(data.evidence.every(fact=>fact.scope==='suggestion'));
   assert(data.gaps.some(gap=>gap.field==='location'));
  }
  return verifiedMock(init,{}, {write:()=>[{ref:'suggest_contact',wording:1}]});
 });
 const reply=await (await call([licenceOfficeQuestion],fixtureKey,{body:{trace:true}})).json();
 assert.equal(reply.mode,'gemini');
 assert.equal(reply.composition,'guided');
 assert.equal(reply.trace.search.status,'disabled');
 assert.equal(reply.trace.provider.reviewer.status,'deterministic');
 assert.deepEqual(reply.trace.evidence,[]);
 assert.deepEqual(reply.trace.requestedFields,['location']);
 assert.equal(reply.blocks.find(block=>block.type==='text')?.text,advice);
 assert.equal(reply.blocks.find(block=>block.type==='text')?.kind,'suggestion');
 assert(reply.sources.some(source=>source.origin==='directory'&&source.url==='https://eservices.mot.ps/portal/'));
});

test('An invented filing office cannot pass as advice even alongside a valid wording index',async t=>{
 t.mock.method(globalThis,'fetch',async (url,init)=>verifiedMock(init,{}, {
  write:()=>[{ref:'suggest_contact',wording:0,lines:[
   'بتقدر تقدم طلب بدل تالف لرخصة القيادة من خلال مراجعة مديريات وزارة النقل والمواصلات في محافظتك.'
  ]}],verify:()=>assert.fail('The proposed filing location must be rejected before the reviewer runs')
 }));
 const reply=await (await call([licenceOfficeQuestion],fixtureKey,{body:{trace:true}})).json();
 assert.equal(reply.mode,'knowledge');
 assert.equal(reply.reason,'evidence_validation');
 const action=reply.blocks.find(block=>block.type==='text'&&block.kind==='suggestion')?.text;
 assert.match(action,/وزارة النقل والمواصلات.*أي مكتب.*موعد/u);
 assert(reply.sources.some(source=>source.origin==='directory'&&source.url==='https://eservices.mot.ps/portal/'));
 assert.doesNotMatch(JSON.stringify(reply.blocks),/من خلال مراجعة مديريات|المعلومة غير مؤكدة ضمن نطاق/u);
});

test('Ordinary-to-biometric correction retains the checklist question and separates evidence',async()=>{
 const question='شو أوراق تجديد الجواز الفلسطيني العادي في الضفة؟';
 const reply=(await (await call([question],{}, {body:{trace:true}})).json());
 assert.equal(reply.route.evidenceRecord,'PASS-091');
 assert.equal(reply.trace.filingDocumentType,'palestinian_passport');
 assert(reply.trace.evidence.some(fact=>fact.id==='documents'));
 assert(reply.blocks.some(block=>block.type==='notice'&&block.claim==='documents'));
 const corrected=await (await call([question,'قصدي إصدار بيومتري بدل جوازي العادي'],{}, {
  body:{trace:true,context:reply.route}
 })).json();
 assert.equal(corrected.route.evidenceRecord,'PASS-191');
 assert.equal(corrected.trace.filingDocumentType,'palestinian_biometric_passport');
 assert.deepEqual(corrected.trace.requestedFields,['documents']);
 assert(!corrected.trace.evidence.some(fact=>fact.id==='documents'));
 assert(corrected.trace.gaps.some(gap=>gap.field==='documents'));
 assert.match(corrected.blocks.map(block=>block.text).join(' '),/138/u);
 assert(corrected.blocks.some(block=>block.kind==='suggestion'&&/أصلها.*نسخة/u.test(block.text)));
 const switchedBack=await (await call(['قصدي العادي، مش البيومتري'],{}, {body:{trace:true,context:corrected.route}})).json();
 assert.equal(switchedBack.trace.filingDocumentType,'palestinian_passport');
 assert(switchedBack.trace.evidence.some(fact=>fact.id==='documents'));
});
test('Configured primary unavailable and malformed fallback response degrade safely',async t=>{
 const urls=[];
 t.mock.method(globalThis,'fetch',async url=>{
  urls.push(url);
  if(url.endsWith('gemini-test-primary:generateContent'))return new Response(null,{status:404});
  if(url.endsWith('/gemini-test-lite'))return Response.json({name:'models/gemini-test-lite',supportedGenerationMethods:['generateContent']});
  return Response.json({candidates:[{content:{parts:[{text:'invalid'}]}}]});
 });
 const res=await call(['كم رسوم تجديد الجواز في غزة؟'],{...fixtureKey,GEMINI_MODEL:'gemini-test-primary',GEMINI_FALLBACK_MODEL:'gemini-test-lite'});
 const result=await res.json();
 assert.equal(result.mode,'knowledge');
 assert.equal(result.reason,'unavailable');
 assert.match(result.blocks[0].text,/35/);
 assert.equal(urls.length,2);
});
test('Natural Palestinian Arabic is displayed with its verified claim and source',async t=>{
 const sentence='إذا ضاعت هويتك، المادة 49(1) بتنص على إنك تعمل محضر بأقرب مركز شرطة وتقدم طلب بدل فاقد خلال 15 يومًا من الفقد، وتبلّغ دائرة الأحوال المدنية اللي إنت مقيّد فيها وتنشر إعلان الفقد بصحيفة يومية.';
 t.mock.method(globalThis,'fetch',async (url,init)=>verifiedMock(init,{}, {
  write:()=>[{ref:'legal_id_loss_report',lines:[sentence]}],verify:({parts})=>{
   assert.equal(parts[0].fact.id,'legal_id_loss_report');
   assert.match(parts[0].fact.lines[0],/أقرب مركز شرطة/u);
   return [0];
  }
 }));
 const data=await (await call(['ضاعت هويتي بالضفة، شو بنص القانون؟'])).json();
 assert.equal(data.mode,'gemini');
 assert.equal(data.composition,'hybrid');
 assert(data.blocks.some(block=>block.claim==='legal_id_loss_report'&&block.text===sentence));
 assert(data.sources.some(source=>source.fields.includes('legal_id_loss_report')));
});

test('Unverified amounts, references, links, and semantic misstatements cannot reach the answer',async t=>{
 for(const [ref,sentence,checks] of [
  ['fee','رسوم المعاملة 850 دينار.',0],['duration','الرسوم غير موجودة.',0],
  ['fee','راجع https://example.com للرسوم.',0],['fee','الرسوم 35 دينار ولكنها تشمل رسوم تصريح سفر.',0]
 ]){
  let verified=0;
  t.mock.method(globalThis,'fetch',async (url,init)=>verifiedMock(init,{}, {
   write:()=>[{ref,lines:[sentence]}],verify:()=>{verified++;return [];}
  }));
  const data=await (await call(['كم رسوم تجديد الجواز في غزة؟'])).json();
  assert.equal(data.mode,'knowledge');
  assert.equal(data.reason,'evidence_validation');
  assert.match(data.blocks[0].text,/35 دينار/);
  assert.ok(!JSON.stringify(data).includes(sentence));
  assert.equal(verified,checks);
  t.mock.restoreAll();
 }
});

test('Return safe provider diagnostic in a useful billing-failure fallback',async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json({error:{
  message:'Example private upstream payload',
  status:'FAILED_PRECONDITION',
  details:[{reason:'BILLING_DISABLED'}]
 }},{status:400}));
 const data=await (await call(['كم رسوم تجديد الجواز في غزة؟'])).json();
 assert.equal(data.mode,'knowledge');
 assert.equal(data.reason,'BILLING_DISABLED');
 assert.equal(data.providerStatus,400);
 assert.match(data.blocks[0].text,/35/);
 assert.doesNotMatch(JSON.stringify(data),/Example private upstream payload/);
});

test('Each of the bounded writing and verification phases can use a verified fallback',async t=>{
 const requests=[];
 const env={...fixtureKey,GEMINI_MODEL:'gemini-slow-primary',GEMINI_FALLBACK_MODEL:'gemini-quick-fallback'};
 t.mock.method(globalThis,'fetch',async (url,init)=>{
  requests.push(url);
  assert.ok(init.signal);
  if(url.endsWith('gemini-slow-primary:generateContent'))throw new DOMException('provider deadline','TimeoutError');
  if(url.endsWith('/gemini-quick-fallback'))return Response.json({name:'models/gemini-quick-fallback',supportedGenerationMethods:['generateContent']});
  return verifiedMock(init,{}, {write:({evidence})=>evidence.map(fact=>fact.id==='legal_id_loss_report'?
   {ref:fact.id,lines:[fact.lines[0].replace('تنص على','بتنص على')]}:{ref:fact.id,lines:fact.lines})});
 });
 const result=await (await call(['ضاعت هويتي بالضفة، شو بنص القانون؟'],env)).json();
 assert.equal(result.route.model,'gemini-quick-fallback');
 assert.equal(result.composition,'hybrid');
 assert.equal(requests.filter(url=>url.includes('quick-fallback:generateContent')).length,2);
 assert.equal(requests.filter(url=>url.endsWith('/gemini-quick-fallback')).length,0);
 assert.equal(requests.length,3);
});

test('Lost ID serves cited Article 49 while awaiting the filing jurisdiction',async t=>{
 t.mock.method(globalThis,'fetch',async()=>{assert.fail('A clarification response does not need a provider call');});
 const reply=await (await call(['ضاعت هويتي، شو أعمل؟'])).json();
 assert.equal(reply.mode,'knowledge');
 assert.equal(reply.route.record,'ID-002');
 assert.equal(reply.route.pending,'jurisdiction');
 assert.equal(reply.blocks.filter(b=>b.text.includes('أقرب مركز شرطة')).length,1);
 assert.match(reply.blocks.map(b=>b.text).join(' '),/وين رح تقدّم/);
 assert.match(reply.sources[0].title,/49/);
 assert.doesNotMatch(JSON.stringify(reply),/2764/);
});

test('The hybrid answer preserves every cited document and answers the requested fields',async t=>{
 t.mock.method(globalThis,'fetch',async (url,init)=>verifiedMock(init));
 const result=await (await call(['شو الوثائق المطلوبة وكم الرسوم لتجديد الجواز في غزة؟'])).json();
 assert.equal(result.composition,'hybrid');
 assert.equal(result.blocks[0].claim,'documents');
 assert.ok(result.blocks.some(block=>block.claim==='fee'&&/35/.test(block.text)));
 assert.equal(result.blocks.filter(b=>b.type==='bullet'&&b.claim==='documents').length,6);
 assert.ok(result.sources.some(source=>source.fields.includes('documents')&&source.fields.includes('fee')));
});

test('A partially omitted document list is replaced by the complete evidence checklist',async t=>{
 t.mock.method(globalThis,'fetch',async (url,init)=>verifiedMock(init,{}, {
  write:({evidence})=>evidence.map(fact=>({ref:fact.id,lines:fact.id==='documents'?fact.lines.slice(0,1):fact.lines}))
 }));
 const result=await (await call(['شو الوثائق المطلوبة لتجديد الجواز في غزة؟'])).json();
 assert.equal(result.blocks.filter(b=>b.type==='bullet'&&b.claim==='documents').length,6);
 assert.ok(result.sources.some(source=>source.fields.includes('documents')));
});
test('The exact lost-ID conversation advances from reason to filing region and clears the pending state',async t=>{
 model(t,{intent:'procedure',service:'identity',variant:'renew'});
 const first=await (await call(['كيف اجدد هويتي'])).json();
 assert.equal(first.route.pending,'variant');
 assert.ok(first.clarificationOptions.some(choice=>choice.label==='مفقودة'));
 t.mock.restoreAll();
 let upstreamCalls=0;
 t.mock.method(globalThis,'fetch',async()=>{
  upstreamCalls++;
  throw Error('The short choice must be resolved before consulting the model');
 });
 const lost=await (await call(['كيف اجدد هويتي','مفقودة'],fixtureKey,{body:{context:first.route}})).json();
 assert.equal(lost.route.record,'ID-002');
 assert.equal(lost.route.pending,'jurisdiction');
 assert.notEqual(lost.blocks.at(-1).text,first.blocks.at(-1).text);
 assert.match(lost.blocks[0].text,/بدل فاقد.*وين بدك/u);
 assert.equal(lost.blocks.length,1);
 assert.ok(lost.clarificationOptions.some(choice=>/غزة/.test(choice.label)));
 const filed=await (await call(['كيف اجدد هويتي','مفقودة','الضفة'],{},{body:{context:lost.route}})).json();
 assert.equal(filed.route.record,'ID-002');
 assert.equal(filed.route.jurisdiction,'west_bank');
 assert.ok(!filed.route.pending);
 assert.equal(upstreamCalls,0);
});

test('All five contextual Arabic turns survive a shared-IP burst and cost zero provider calls',async t=>{
 t.mock.method(globalThis,'fetch',async()=>assert.fail('These turns must never fetch Gemini or Search'));
 const env={...fixtureKey,GEMINI_SEARCH_MODEL:'gemini-2.5-flash-lite'};
 const ip='shared-local-clarification';
 for(let i=0;i<16;i++)assert.equal((await call(['كيف اجدد هويتي؟'],env,{ip})).status,200);
 const turns=[];
 let context={};
 for(const q of ['كيف اجدد هويتي؟','مفقودة','قطاع غزة','كم الرسوم؟','شو الأوراق المطلوبة؟','وين أروح؟']){
  turns.push(q);
  const response=await call(turns.slice(-3),env,{ip,body:{trace:true,context}});
  assert.equal(response.status,200,q);
  const answer=await response.json();
  assert.equal(answer.mode,'knowledge',q);
  assert.equal(answer.trace.generationCalls,0,q);
  assert.equal(answer.route.service,'identity');
  assert(answer.blocks.some(block=>block.text.trim()),q);
  if(q==='مفقودة')assert.match(answer.blocks[0].text,/بدل فاقد.*وين بدك/u);
  if(q==='كم الرسوم؟'){
   assert.equal(answer.route.jurisdiction,'gaza');
   assert.match(answer.blocks[0].text,/ما عندي رسم حالي مؤكّد/u);
   assert.equal(answer.sources.some(source=>source.fields.includes('fee')),false);
  }
  if(q==='شو الأوراق المطلوبة؟')assert(answer.route.fields.includes('documents'));
  context=answer.route;
 }
});

test('The filing choice القدس advances the contextual slot without calling a provider',async t=>{
 t.mock.method(globalThis,'fetch',async()=>assert.fail('No fetch for a locally resolved filing choice'));
 const answer=await (await call(['مفقودة','القدس'],fixtureKey,{body:{trace:true,context:{service:'identity',
  variant:'lost',record:'ID-002',pending:'jurisdiction'}}})).json();
 assert.equal(answer.route.jurisdiction,'east_jerusalem');
 assert.equal(answer.trace.generationCalls,0);
 assert(!answer.route.pending);
});

test('Concurrent browsers sharing an IP can use Gemini and keep local replies after its budget',async t=>{
 let active=0,maxActive=0,requests=0;
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  requests++;active++;maxActive=Math.max(active,maxActive);
  await new Promise(resolve=>setTimeout(resolve,15));
  active--;
  return verifiedMock(init);
 });
 const ip='shared-ai-browsers';
 const ask=(browserId)=>call(['كم رسوم تجديد جواز السفر في غزة؟'],fixtureKey,{ip,body:{trace:true,browserId}});
 const left='10000000-0000-4000-a000-000000000001',right='10000000-0000-4000-a000-000000000002';
 const both=await Promise.all([ask(left),ask(right),ask(left),ask(right)]);
 assert.equal(maxActive,2);
 assert(both.every(response=>response.status===200));
 for(let i=0;i<6;i++)await ask(left);
 const personal=await (await ask(left)).json();
 assert.equal(personal.trace.generationCalls,0);
 assert.equal(personal.reason,'busy');
 assert.equal((await (await ask(right)).json()).mode,'gemini');
 assert.equal((await (await ask(right)).json()).mode,'gemini');
 const shared=await (await ask(right)).json();
 assert.equal(shared.trace.generationCalls,0);
 assert.match(shared.blocks[0].text,/35 دينار/u);
 assert.equal(requests,12);
});

test('Daily provider quota blocks reattempts and keeps verified answers available',async t=>{
 const calls=[];
 t.mock.method(globalThis,'fetch',async(url)=>{
  calls.push(url);
  return Response.json({error:{status:'RESOURCE_EXHAUSTED',details:[{violations:[{
   quotaId:'GenerateRequestsPerDayPerProjectPerModel-FreeTier'}]},{retryDelay:'45s'}]}},
   {status:429,headers:{'retry-after':'30'}});
 });
 const first=await (await call(['كم رسوم تجديد جواز السفر في غزة؟'],fixtureKey,{body:{trace:true}})).json();
 assert(first.trace.attempts.every(attempt=>attempt.status===429&&attempt.diagnostic==='daily_quota'&&attempt.retryAfter>=45));
 assert.equal(first.reason,'busy');
 assert.equal(first.trace.generationCalls,2);
 const again=await (await call(['كم رسوم تجديد جواز السفر في غزة؟'],fixtureKey,{body:{trace:true}})).json();
 assert.equal(again.trace.generationCalls,0);
 assert.equal(again.mode,'knowledge');
 assert.match(again.blocks[0].text,/35 دينار/u);
 assert.equal(calls.length,2);
});

test('A primary 500 and secondary 502 return an attributed answer with no extra retry',async t=>{
 t.mock.method(globalThis,'fetch',async url=>new Response(null,{status:url.includes('3.5-')?500:502}));
 const reply=await (await call(['كم رسوم تجديد جواز السفر في غزة؟'],fixtureKey,{body:{trace:true}})).json();
 assert.equal(reply.mode,'knowledge');
 assert.deepEqual(reply.trace.attempts.map(attempt=>attempt.status),[500,502]);
 assert(reply.sources.some(source=>source.fields.includes('fee')));
});
for(const [message,id] of [['مفقودة','ID-002'],['تالفة','ID-003'],['قديمة','ID-004'],['تعديل البيانات','ID-005']]){
 test('Typed and clickable identity choice resolves: '+message,async()=>{
  const first=await (await call(['كيف اجدد هويتي'],{})).json();
  const button=first.clarificationOptions.find(choice=>choice.label===message);
  assert.ok(button);
  for(const input of [message,button.message]){
   const reply=await (await call([input],{},{body:{context:first.route}})).json();
   assert.equal(reply.route.record,id);
   assert.equal(reply.route.pending,'jurisdiction');
  }
 });
}
for(const [message,region] of [['غزة','gaza'],['الضفة','west_bank']]){
 test('A geographic choice resolves the same service: '+message,async()=>{
  const pending=await (await call(['هويتي مفقودة'],{})).json();
  const next=await (await call([message],{},{body:{context:pending.route}})).json();
  assert.equal(next.route.record,'ID-002');
  assert.equal(next.route.jurisdiction,region);
  assert.ok(!next.route.pending);
  assert.doesNotMatch(next.blocks.map(block=>block.text).join(' '),/وين رح تقدّم/);
 });
}
test('An unclear short answer produces a targeted prompt rather than repeating the original question',async()=>{
 const first=await (await call(['كيف اجدد هويتي'],{})).json();
 const next=await (await call(['مش متأكد'],{},{body:{context:first.route}})).json();
 assert.equal(next.route.pending,'variant');
 assert.notEqual(next.blocks.at(-1).text,first.blocks.at(-1).text);
 assert.ok(next.clarificationOptions.length);
});
test('Repeated unclear answers stop the question loop and retain working choices',async()=>{
 const first=await (await call(['كيف اجدد هويتي'],{})).json();
 const nudged=await (await call(['مش متأكد'],{},{body:{context:first.route}})).json();
 assert.equal(nudged.route.pendingRetried,true);
 const paused=await (await call(['مش متأكد'],{},{body:{context:nudged.route}})).json();
 assert.match(paused.blocks.at(-1).text,/الخيارات بتضل متاحة/);
 assert.ok(paused.clarificationOptions.length);
 const next=await (await call(['مفقودة'],{},{body:{context:paused.route}})).json();
 assert.equal(next.route.record,'ID-002');
 assert.equal(next.route.pending,'jurisdiction');
 assert.equal(next.route.pendingRetried,undefined);
});
test('Old stored conversations resolve a bare Arabic answer without trusting the former inferred renewal',async t=>{
 let upstreamCalls=0;
 t.mock.method(globalThis,'fetch',async()=>{upstreamCalls++;throw Error('unexpected request');});
 const result=await (await call(['كيف اجدد هويتي','مفقودة'],fixtureKey,{body:{
  context:{service:'identity',variant:'renew',intent:'procedure'}
 }})).json();
 assert.equal(result.route.record,'ID-002');
 assert.equal(result.route.pending,'jurisdiction');
 assert.equal(upstreamCalls,0);
});
test('Negating a clarification option does not confirm that case',async()=>{
 const first=await (await call(['كيف اجدد هويتي'],{})).json();
 const reply=await (await call(['مش مفقودة'],{},{body:{context:first.route}})).json();
 assert.equal(reply.route.pending,'variant');
 assert.equal(reply.route.record,undefined);
 const correction=await (await call(['مش مفقودة، تالفة'],{},{body:{context:first.route}})).json();
 assert.equal(correction.route.record,'ID-003');
});
test('Primary quota switches once to verified Flash Lite fallback and respects cooldowns',async t=>{
 const requests=[];
 const env={...fixtureKey,GEMINI_MODEL:'gemini-3.5-test-lite',GEMINI_FALLBACK_MODEL:'gemini-3.1-test-lite'};
 let isBusy=false;
 t.mock.method(globalThis,'fetch',async (url,init)=>{
  requests.push(url);
  if(url.endsWith('/gemini-3.5-test-lite:generateContent')||isBusy&&url.endsWith('/gemini-3.1-test-lite:generateContent'))
   return Response.json({error:{status:'RESOURCE_EXHAUSTED'}},{status:429,headers:{'retry-after':'30'}});
  if(url.endsWith('/gemini-3.1-test-lite'))return Response.json({name:'models/gemini-3.1-test-lite',supportedGenerationMethods:['generateContent']});
  return verifiedMock(init);
 });
 const good=await (await call(['كم رسوم تجديد الجواز في غزة؟'],env)).json();
 assert.equal(good.route.model,'gemini-3.1-test-lite');
 assert.equal(requests.length,2);
 isBusy=true;
 assert.equal((await (await call(['كم رسوم تجديد الجواز في غزة؟'],env)).json()).reason,'busy');
 assert.equal((await (await call(['كم رسوم تجديد الجواز في غزة؟'],env)).json()).reason,'busy');
 assert.equal(requests.length,3);
});

test('West Bank passport follow-ups preserve the case and cite contact guidance without a Gaza checklist',async()=>{
 let context={};
 for(const [question,field] of [
  ['كيف اجدد جواز السفر',null],['الضفة الغربية',null],['وين أقدم الطلب؟','location'],
  ['شو الأوراق المطلوبة؟','documents'],['كم الرسوم؟','fee']
 ]){
  const answer=await (await call([question],{},{body:{context}})).json();
  context=answer.route;
  assert.equal(context.record,'PASS-002');
  assert.equal(context.variant,'renew');
  if(question.startsWith('كيف')){assert.equal(context.pending,'jurisdiction');continue;}
  assert.equal(context.jurisdiction,'west_bank');
  assert.equal(context.evidenceRecord,'PASS-191');
  assert.equal(context.readinessMode,'guided');
  if(field)assert.deepEqual(context.fields,[field]);
  const text=answer.blocks.map(block=>block.text).join(' ');
  if(field)assert.doesNotMatch(text,/138|المصيون/u);
  else assert.match(text,/138/u);
  assert.ok(answer.sources.some(source=>source.fields.includes(field?'suggest_contact':'contact')&&/moi\.pna\.ps\/page\/64/.test(source.url)));
  assert.ok(answer.sources.every(source=>!source.url.includes('SEQ_ID=40')));
  assert.doesNotMatch(answer.blocks.map(block=>block.text).join(' '),/35 دينار|أربع صور/);
 }
});

test('Readiness receives scoped public guidance while preserving exact legacy checklist and wallet matching',async()=>{
 const response=await worker.fetch(new Request(origin+'/readiness-knowledge.json'),{});
 const data=await response.json();
 assert.match(data.knowledgeVersion,/^ATHAR-/);
 assert.equal(data.catalog.length,30);
 const renewal=data.catalog.find(record=>record.id==='PASS-002');
 assert.equal(renewal.jurisdiction,'gaza');
 assert.equal(renewal.fields.documents.status,'verified');
 assert.match(data.guidance['PASS-002'].west_bank.contact.text[0],/138/);
 assert.equal(data.guidance['PASS-002'].west_bank.location,undefined);
 assert.equal(data.guidance['PASS-002'].west_bank.documents,undefined);
 assert.equal(data.guidance['PASS-002'].west_bank.fee,undefined);
 assert.doesNotMatch(JSON.stringify(data),/starter_reference|discoveryOnly/);
 const result=await (await call(['شو ناقصني لتجديد الجواز في غزة؟'],fixtureKey)).json();
 assert.equal(result.route.intent,'readiness');
 assert.equal(result.mode,'knowledge');
 assert.equal(result.anonymousPrioritizationAvailable,true);
 assert.deepEqual(result.requiredCategories,['id','birth']);
 assert.doesNotMatch(JSON.stringify(result),/fixture-only/);
});

test('Personal identifiers, wallet receipts and browser authentication details stay outside public retrieval',async t=>{
 t.mock.method(globalThis,'fetch',async()=>assert.fail('Use the local privacy response'));
 const answer=await (await call(['هل أرسل رقم هويتي 123456789 حتى تبحث عن معاملتي؟'],fixtureKey,{
  body:{wallet:{number:'TEST_PRIVATE_NUMBER'},password:'TEST_PRIVATE_PASSWORD'}
 })).json();
 assert.match(answer.blocks[0].text,/ما تبعت رقم هويتك/);
 assert.equal(answer.mode,'knowledge');
 assert.deepEqual(answer.sources,[]);
 assert.doesNotMatch(JSON.stringify(answer),/123456789|TEST_PRIVATE/);
});

test('Travel retains departure scope and destination through a short document clarification',async()=>{
 const ask=async (question,context)=>(await call([question],{},{body:{context}})).json();
 const start=await ask('بقدر أسافر بكرا للأردن؟');
 assert.equal(start.route.pending,'jurisdiction');
 assert.equal(start.route.target,'الأردن');
 const depart=await ask('القدس الشرقية',start.route);
 assert.equal(depart.route.pending,'document_type');
 assert.equal(depart.route.target,'الأردن');
 const document=await ask('جواز أردني مؤقت',depart.route);
 assert.equal(document.route.service,'travel');
 assert.equal(document.route.jurisdiction,'east_jerusalem');
 assert.equal(document.route.documentType,'jordanian_temporary_passport');
 assert.equal(document.route.target,'الأردن');
 assert.equal(document.route.pending,undefined);
 assert.ok(document.sources.some(source=>new URL(source.url).hostname==='www.moi.gov.jo'));
 assert.doesNotMatch(JSON.stringify(document),/عبورك مضمون|دخولك مضمون|moidev\.moi\.gov\.ps/);
});

test('A West Bank lost-ID preparation links the correct verified list without changing the original catalog',async()=>{
 const answer=await (await call(['ضاعت هويتي بالضفة، وشو الأوراق المطلوبة؟'],{})).json();
 assert.equal(answer.route.readinessId,'ID-002');
 assert.equal(answer.route.readinessMode,'scoped');
 assert.equal(answer.route.evidenceRecord,'ID-038');
 const data=await (await worker.fetch(new Request(origin+'/readiness-knowledge.json'),{})).json();
 const card=data.catalog.find(record=>record.id==='ID-002');
 const edition=data.scopeRequirements['ID-002'];
 assert.equal(card.fields.documents.status,'unavailable');
 assert.deepEqual(edition.west_bank.value.map(item=>item.id),['loss-form','blue-photos','police-report','newspaper-notice']);
 assert.equal(edition.gaza,undefined);
 assert.equal(edition.abroad,undefined);
 assert.match(edition.west_bank.source,/Details\/38$/);
});

test('English overseas ID answers localize statutory guidance and separate confirmed law from operations',async()=>{
 const reply=await (await call(['How do I replace my lost Palestinian identity card abroad?'],{}, {body:{lang:'en'}})).json();
 assert.match(reply.blocks.map(block=>block.text).join(' '),/Palestinian missions/);
 assert.doesNotMatch(reply.blocks.map(block=>block.text).join(' '),/\p{Script=Arabic}/u);
 assert.equal(reply.blocks.filter(block=>block.kind==='legal'&&block.type!=='heading'&&/46/.test(block.text)).length,1);
 assert.match(reply.blocks.map(block=>block.text).join(' '),/do not establish current office procedures/);
});

test('A paid-tier grounding denial preserves generation and prevents search retries on follow-up',async t=>{
 const env={...fixtureKey,GEMINI_MODEL:'gemini-paid-test',GEMINI_FALLBACK_MODEL:'gemini-paid-test-fallback',GEMINI_SEARCH_MODEL:'gemini-paid-test'};
 const searches=[];
 t.mock.method(globalThis,'fetch',async (url,init)=>{
  const prompt=JSON.parse(init.body);
  if(prompt.tools?.length){
   searches.push(url);
   return Response.json({error:{status:'RESOURCE_EXHAUSTED',message:'Search requires a paid tier project'}},{status:429});
  }
  return verifiedMock(init);
 });
 let context={};
 for(const question of ['كم رسوم تجديد جواز السفر بالضفة الغربية؟','أحتاج معرفة مكان تقديم طلب تجديد جواز السفر الفلسطيني بالضفة الغربية قبل أن أزور الوزارة']){
  const reply=await (await call([question],env,{body:{context}})).json();
  assert.equal(reply.mode,'gemini');
  assert.equal(reply.route.jurisdiction,'west_bank');
  context=reply.route;
  assert.deepEqual(reply.search,{status:'restricted',model:'gemini-paid-test',searchPerformed:false,
   providerStatus:429,diagnostic:'billing_required'});
  assert.ok(reply.sources.length);
  assert.doesNotMatch(JSON.stringify(reply),/Search requires a paid tier project|fixture-only/);
 }
 assert.equal(searches.length,1);
 assert.match(searches[0],/gemini-paid-test:generateContent$/);
});

test('A transient Gemini outage uses the configured fallback without weakening source validation',async t=>{
 const params={...fixtureKey,GEMINI_MODEL:'gemini-temporary-outage',GEMINI_FALLBACK_MODEL:'gemini-temporary-fallback'};
 const calls=[];
 t.mock.method(globalThis,'fetch',async (url,init)=>{
  calls.push(url);
  if(url.endsWith('gemini-temporary-outage:generateContent'))return new Response(null,{status:503});
  if(url.endsWith('/gemini-temporary-fallback'))return Response.json({name:'models/gemini-temporary-fallback',supportedGenerationMethods:['generateContent']});
  return verifiedMock(init);
 });
 const reply=await (await call(['كم رسوم تجديد الجواز في غزة؟'],params)).json();
 assert.equal(reply.mode,'gemini');
 assert.equal(reply.route.model,'gemini-temporary-fallback');
 assert.match(reply.blocks[0].text,/35 دينار/);
 assert.ok(reply.sources.some(source=>source.fields.includes('fee')));
 assert.equal(calls.length,2);
});

test('Generated authority and contact text cannot turn a contact point into a filing office',async t=>{
 const fabricated='يتم تقديم الطلب لدى الإدارة العامة للجوازات والجنسية في وزارة الداخلية الفلسطينية.';
 t.mock.method(globalThis,'fetch',async (url,init)=>verifiedMock(init,{}, {
  write:({evidence})=>evidence.map(fact=>({ref:fact.id,lines:fact.id==='authority'?[fabricated]:fact.lines}))
 }));
 const reply=await (await call(['مين الجهة المختصة بتجديد جواز السفر بالضفة؟'])).json();
 assert.equal(reply.mode,'knowledge');
 assert.ok(reply.blocks.some(block=>block.claim==='authority'&&/الجهة المختصة/.test(block.text)));
 assert.ok(reply.sources.some(source=>source.fields.includes('authority')&&source.url.includes('/page/64/')));
 assert.doesNotMatch(JSON.stringify(reply),/يتم تقديم الطلب لدى الإدارة العامة للجوازات والجنسية/);
});

test('Few-shot examples are scoped, bounded and excluded from evidence verification',async t=>{
 let inspected=0;
 t.mock.method(globalThis,'fetch',async (url,init)=>verifiedMock(init,{}, {observe:data=>{
  inspected++;
  assert(data.styleExamples.length>=1&&data.styleExamples.length<=2);
  assert(data.styleExamples.every(example=>/بيومتري|الضفة/u.test(example.user)));
  assert(data.evidence.every(record=>!Object.hasOwn(record,'assistant')));
  assert.doesNotMatch(JSON.stringify(data.evidence),/35 دينار|7 دنانير/u);
 },verify:()=>assert.fail('Approved guidance should need one Gemini call')}));
 const reply=await (await call(['قديش رسوم تجديد جواز بيومتري بالضفة الغربية؟'],fixtureKey,{body:{trace:true}})).json();
 assert.equal(inspected,1);
 assert.equal(reply.mode,'gemini');
 assert.equal(reply.trace.examples.length,1);
 assert.match(reply.blocks[0].text,/رسم حالي/u);
 assert(!reply.sources.some(source=>source.fields.includes('fee')));
});

test('Held-out full conversations are absent from the golden data and its substantively different turns',async()=>{
 const read=name=>readFile(new URL('./conversation/'+name,import.meta.url),'utf8').then(JSON.parse);
 const [golden,heldout]=await Promise.all([read('ATHAR_Golden_Dataset.json'),read('ATHAR_Heldout_Evaluation.json')]);
 const normalized=text=>text.normalize('NFKD').replace(/[^\p{Letter}\p{Number}]+/gu,' ').trim();
 const learned=new Set([...golden.examples.map(example=>example.question),...golden.conversations.flatMap(conversation=>
  conversation.turns.map(turn=>turn.user))].map(normalized));
 assert.equal(new Set(heldout.scenarios.map(scenario=>scenario.category)).size,7);
 for(const scenario of heldout.scenarios)for(const turn of scenario.turns){
  const question=normalized(turn.q);
  if(question.split(' ').length>2)assert(!learned.has(question),turn.q);
 }
 assert(!source.includes('heldout-identity-gaza'));
});

test('Arabic model output on an English request falls back to localized verified evidence',async t=>{
 t.mock.method(globalThis,'fetch',async (url,init)=>verifiedMock(init,{}, {
  write:({evidence})=>evidence.map(fact=>({ref:fact.id,lines:['الجهة المختصة هي مديرية الجوازات.']})),
  verify:()=>assert.fail('Wrong-language parts should never reach the reviewer')
 }));
 const reply=await (await call(['How do I replace a damaged Palestinian passport in the West Bank?'],fixtureKey,{body:{lang:'en'}})).json();
 assert.equal(reply.reason,'evidence_validation');
 assert.equal(reply.mode,'knowledge');
 assert.match(reply.blocks.map(block=>block.text).join(' '),/Public inquiries|public inquiries/);
 assert.doesNotMatch(reply.blocks.map(block=>block.text).join(' '),/\p{Script=Arabic}/u);
});

test('An explicitly pinned Search model stays separate from the generation model after access denial',async t=>{
 const env={...fixtureKey,GEMINI_SEARCH_MODEL:'gemini-2.5-flash-lite'};
 const searches=[];
 const generations=[];
 t.mock.method(globalThis,'fetch',async (url,init)=>{
  const request=JSON.parse(init.body);
  const model=url.split('/').at(-1).split(':')[0];
  if(request.tools?.length){
   searches.push(model);
   return Response.json({error:{status:'NOT_FOUND',message:'This model is no longer available to new users.'}},{status:404});
  }
  generations.push(model);
  return verifiedMock(init);
 });
 let context={};
 for(const question of ['كم رسوم تجديد جواز السفر بالضفة الغربية؟','أحتاج معرفة مكان تقديم طلب تجديد جواز السفر الفلسطيني بالضفة الغربية قبل أن أزور الوزارة']){
  const reply=await (await call([question],env,{body:{context}})).json();
  context=reply.route;
  assert.equal(reply.mode,'gemini');
  assert.equal(reply.route.model,'gemini-3.5-flash-lite');
  assert.deepEqual(reply.search,{status:'unsupported',model:'gemini-2.5-flash-lite',searchPerformed:false,
   providerStatus:404,diagnostic:'search_model_access_restricted'});
  assert.ok(reply.sources.length);
  assert.doesNotMatch(JSON.stringify(reply),/no longer available to new users|fixture-only/);
 }
 assert.deepEqual(searches,['gemini-2.5-flash-lite']);
 assert.ok(generations.length>0&&generations.every(model=>model==='gemini-3.5-flash-lite'));
});
