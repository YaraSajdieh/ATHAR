import assert from 'node:assert/strict';
import test from 'node:test';
import { publicSearchPlan, searchAssistantEvidence, probeAssistantSearch } from './assistant-search.mjs';

const route={intent:'fee',service:'passport',variant:'renew',jurisdiction:'west_bank',fields:['fee']};
const model='gemini-synthetic-search';
const plan=publicSearchPlan(route);
const clock=()=>Date.UTC(2026,11,11);
const searchURL='https://vertexaisearch.cloud.google.com/grounding-api-redirect/athar-fixture';
function data({text,uris=[searchURL],supported=true,suggestions=''}) {
 return Response.json({candidates:[{
  content:{parts:[{text}]},groundingMetadata:{
   webSearchQueries:['public transaction lookup'],
   searchEntryPoint:{renderedContent:suggestions},
   groundingChunks:uris.map(uri=>({web:{uri}})),
   groundingSupports:supported?[{segment:{startIndex:0,endIndex:Buffer.byteLength(text),text},groundingChunkIndices:uris.map((_,i)=>i)}]:[]
  }
 }]});
}
const quote='رسوم تجديد جواز السفر 250 شيكل';
const provider=(text,uris,supported)=>data({text,uris,supported,
 suggestions:'<a href="https://www.google.com/search?q=public">Search</a><a href="https://example.com/search?q=no">No</a><img src=x onerror=alert(1)>'});
const official=(text,title='تجديد جواز سفر في الضفة الغربية')=>new Response('<!doctype html><h1>'+title+'</h1><article><p>'+text+'</p></article>',
 {headers:{'content-type':'text/html'}});
test('Only missing allowlisted public fields trigger grounding',()=>{
 assert.deepEqual(plan,{service:'passport',variant:'renew',jurisdiction:'west_bank',lang:'ar',fields:['fee','authority','location']});
 assert.equal(publicSearchPlan({...route,jurisdiction:'unknown'}),null);
 assert.equal(publicSearchPlan({...route,intent:'wallet'}),null);
 assert.equal(publicSearchPlan({...route,pending:'variant'}),null);
 assert.equal(publicSearchPlan(route,[{id:'fee',scope:'procedure',lines:['verified local']}]),null);
 assert.ok(publicSearchPlan(route,[{id:'fee',scope:'procedure',lines:['old']}],{staleFields:['fee']}));
});
test('Grounded quote, original official page and exact scope across redirect',async()=>{
 let publicPayload;
 const url='https://www.moi.pna.ps/services/passport-fee-example';
 const search=await searchAssistantEvidence({...plan,request:'real identity 123456789',target:'personal-wallet',query:'private-address'},{
  apiKey:'test-secret',model,clock,fetcher:async (target,opts)=>{
   if(target.startsWith('https://generativelanguage.googleapis.com/')){
    publicPayload=JSON.parse(opts.body);
    assert.equal(opts.headers['x-goog-api-key'],'test-secret');
    return provider('FIELD fee: '+quote,[searchURL]);
   }
   assert.equal(opts.redirect,'manual');
   if(target===searchURL)return new Response(null,{status:302,headers:{location:url}});
   assert.equal(target,url);
   return official(quote);
  }
 });
 assert.deepEqual(publicPayload.tools,[{google_search:{}}]);
 assert.doesNotMatch(JSON.stringify(publicPayload),/test-secret|123456789|personal-wallet|private-address/);
 assert.equal(search.status,'verified');
 assert.equal(search.searchPerformed,true);
 assert.equal(search.evidence[0].id,'fee');
 assert.deepEqual(search.evidence[0].lines,[quote]);
 assert.equal(search.sources[0].url,url);
 assert.deepEqual(search.sources[0].fields,['fee']);
 assert.deepEqual(search.suggestions,[{label:'Search',url:'https://www.google.com/search?q=public'}]);
});
test('Recognize East Jerusalem only when the document class is known, with typed public locality',()=>{
 assert.equal(publicSearchPlan({...route,jurisdiction:'east_jerusalem'}),null);
 const typed=publicSearchPlan({...route,jurisdiction:'east_jerusalem',service:'identity',variant:'first',documentType:'israeli_identity_card'});
 assert.equal(typed.documentClass,'israeli_identity_card');
 const salfit=publicSearchPlan({...route,locality:'سلفيت',documentType:'palestinian_biometric_passport'});
 assert.equal(salfit.locality,'salfit');
 assert.equal(publicSearchPlan({...route,locality:'A private address'}),null);
 assert.equal(publicSearchPlan({...route,jurisdiction:'abroad',hostCountry:'A private address'}),null);
});
test('A search with a fabricated, uncited, or wrong-jurisdiction quote is not a verified result',async()=>{
 const scenarios=[
  [quote,[searchURL],false,official(quote)],
  [quote,['https://www.moi.pna.ps/unknown-fee'],true,official('هذه الصفحة تشرح تجديد الجواز، وتخلو من الرسوم')],
  [quote,['https://www.moi.pna.ps/gaza-fee-example'],true,official(quote,'تجديد جواز سفر في قطاع غزة')],
  [quote,['https://www.moi.pna.ps/first-fee-example'],true,official(quote.replace('تجديد','إصدار لأول مرة'),'إصدار جواز لأول مرة في الضفة الغربية')]
 ];
 for(const [line,uris,supported,source] of scenarios){
  const response=await searchAssistantEvidence(plan,{apiKey:'test-secret',model,clock,fetcher:async target=>
   target.startsWith('https://generativelanguage.googleapis.com')?provider('FIELD fee: '+line,uris,supported):source
  });
  assert.equal(response.status,'no_evidence');
  assert.equal(response.searchPerformed,true);
  assert.deepEqual(response.evidence,[]);
 }
});
test('Never follow a redirect to an unapproved host',async()=>{
 let contacted=false;
 const response=await searchAssistantEvidence(plan,{apiKey:'test-secret',model,clock,fetcher:async target=>{
  if(target.startsWith('https://generativelanguage.googleapis.com'))return provider('FIELD fee: '+quote);
  if(target===searchURL)return new Response(null,{status:302,headers:{location:'https://example.com/pretend-government'}});
  contacted=true;
  return official(quote);
 }});
 assert.equal(contacted,false);
 assert.equal(response.status,'no_evidence');
});
test('Search support probe distinguishes actual metadata from no model/tool permission',async()=>{
 const probe=await probeAssistantSearch(model,{apiKey:'yes',clock,fetcher:async()=>provider('FIELD authority: وزارة الداخلية')});
 assert.equal(probe.searchPerformed,true);
 assert.equal(probe.providerStatus,200);
 const noKey=await probeAssistantSearch(model,{clock,fetcher:async()=>assert.fail('must not call provider')});
 assert.equal(noKey.status,'unconfigured');
 const denied=await probeAssistantSearch(model+'-restricted',{apiKey:'yes',clock,fetcher:async()=>{
  return Response.json({error:{message:'Requires a paid tier project'}},{status:429});
 }});
 assert.equal(denied.status,'restricted');
 assert.equal(denied.diagnostic,'billing_required');
});

test('Grounding cooldown distinguishes paid-tier restrictions from transient quota exhaustion',async()=>{
 const restricted=model+'-paid-tier';
 const busy=model+'-rate-limit';
 let now=clock(), calls=0;
 const run=(id,message)=>probeAssistantSearch(id,{apiKey:'yes',clock:()=>now,fetcher:async()=>{
  calls++;
  return Response.json({error:{message}},{status:429,headers:{'retry-after':'30'}});
 }});
 const refusal=await run(restricted,'Google Search requires a paid tier project');
 assert.equal(refusal.status,'restricted');
 assert.equal(refusal.providerStatus,429);
 assert.equal(refusal.searchPerformed,false);
 now+=31_000;
 assert.equal((await run(restricted,'unused')).diagnostic,'billing_required');
 assert.equal(calls,1);

 const quota=await run(busy,'Quota exceeded. Check your plan and billing details.');
 assert.equal(quota.status,'busy');
 assert.equal(quota.diagnostic,'provider_quota');
 assert.equal(quota.retryAfter,30);
 assert.equal((await run(busy,'unused')).diagnostic,'provider_quota');
 assert.equal(calls,2);
});

test('Retired model access is reported separately from Search quota and billing',async()=>{
 let calls=0;
 const retired=model+'-retired';
 const probe=()=>probeAssistantSearch(retired,{apiKey:'yes',clock,fetcher:async()=>{
  calls++;
  return Response.json({error:{status:'NOT_FOUND',message:'This model is no longer available to new users.'}},{status:404});
 }});
 const result=await probe();
 assert.equal(result.status,'unsupported');
 assert.equal(result.providerStatus,404);
 assert.equal(result.diagnostic,'search_model_access_restricted');
 assert.equal(result.searchPerformed,false);
 assert.deepEqual(await probe(),result);
 assert.equal(calls,1);
});

test('Travel search uses public dimensions and rejects undated eligibility evidence',async()=>{
 const travel=publicSearchPlan({service:'travel',variant:'entry',jurisdiction:'east_jerusalem',
  documentType:'jordanian_temporary_passport',target:'الأردن',fields:['eligibility'],passportNumber:'TEST-PRIVATE'});
 assert.equal(travel.destination,'jordan');
 assert.equal(travel.documentClass,'jordanian_temporary_passport');
 assert.equal(publicSearchPlan({...travel,target:'private itinerary',destination:null}),null);
 const title='Jordan visa for East Jerusalem temporary Jordanian passport';
 const answerText='Visa eligibility depends on the journey and the applicable document class.';
 const quote='FIELD eligibility: '+answerText;
 for(const [date,suffix,expected] of [['2026-12-10','current','verified'],['2024-01-01','outdated','no_evidence'],['','undated','no_evidence']]){
  const uri='https://www.moi.gov.jo/entry-fixture-'+suffix;
  const result=await searchAssistantEvidence(travel,{apiKey:'test-secret',model,clock,fetcher:async (url,init)=>{
   if(url.startsWith('https://generativelanguage.googleapis.com')){
    assert.match(init.body,/temporary Jordanian passport|جواز أردني مؤقت/);
    assert.doesNotMatch(init.body,/TEST-PRIVATE|passportNumber/);
    return provider(quote,[uri]);
   }
   assert.equal(url,uri);
   return new Response(`<h1>${title}</h1>${date?`<time datetime="${date}"></time>`:''}<article>${answerText}</article>`,
    {headers:{'content-type':'text/html'}});
  }});
  assert.equal(result.status,expected);
 }
});
