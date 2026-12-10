import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {composeRetrieved,retrieveAssistant,validateAssistantKnowledge} from './assistant-retrieval.mjs';

const knowledge=JSON.parse(readFileSync(new URL('./knowledge.json',import.meta.url)));
const ask=(text,context={},semantic={},kb=knowledge)=>{
 const result=retrieveAssistant(kb,{turns:[text],context,semantic});
 return {...composeRetrieved(result,'ar'),clarification:result.clarification};
};
const text=reply=>reply.blocks.map(b=>b.text).join('\n');

for(const [question,id] of [
 ['ضاعت هويتي شو أعمل؟','ID-002'],['بدي بدل فاقد للهوية','ID-002'],
 ['جوازي منتهي','PASS-002'],['بدي جواز لأول مرة','PASS-001'],
 ['ضاع جوازي وأنا خارج فلسطين','PASS-005'],['بدي أطلع شهادة ميلاد لابني','CIV-001'],
 ['ضاعت كل أوراقي بسبب الحرب','EXC-001'],['في اختلاف بين اسمي بالجواز والهوية','EXC-005'],
 ['بدي اصحح بيانات الجواز','PASS-006']
]){
 test('Catalog selection: '+question,()=>assert.equal(ask(question).route.record,id));
}
test('Unqualified ID renewal asks for the reason before choosing the procedure',()=>{
 for(const question of ['كيف أجدد هويتي؟','كيف اجدد هويتي؟']){
  assert.match(ask(question).clarification,/قديمة أو تالفة/);
  assert.equal(ask(question).route.service,'identity');
 }
 assert.equal(ask('تالفة',ask('كيف اجدد هويتي؟').route).route.record,'ID-003');
});
test('Passport follow-up keeps variant and scope until user explicitly changes them',()=>{
 let first=ask('بدي أجدد جواز سفري');
 assert.match(first.clarification,/وين رح تقدّم/);
 let west=ask('بالضفة',first.route);
 assert.equal(west.route.record,'PASS-002');
 assert.equal(west.route.jurisdiction,'west_bank');
 let requirements=ask('وشو الأوراق اللي بتلزمني؟',west.route);
 assert.match(text(requirements),/الوثائق المطلوبة/);
 assert.equal(requirements.evidence.length,0);
 let lost=ask('عندي هوية بس الجواز ضايع',requirements.route);
 assert.equal(lost.route.record,'PASS-003');
 assert.equal(lost.route.jurisdiction,'west_bank');
 let gaza=ask('قصدي بقطاع غزة، قديش الرسوم؟',lost.route);
 assert.equal(gaza.route.jurisdiction,'gaza');
 assert.match(text(gaza),/35/);
});
test('Location of application takes precedence when current location is distinguished',()=>{
 const answer=ask('أنا من غزة وحالياً موجود بالضفة، شو أعمل؟',ask('جوازي منتهي').route);
 assert.equal(answer.route.jurisdiction,'west_bank');
 assert.doesNotMatch(text(answer),/35/);
});
test('Two fields in one turn show known and unknown separately with field citations',()=>{
 const answer=ask('كم الرسوم وبقدر أقدم أونلاين لتجديد الجواز في غزة؟');
 assert.equal(answer.route.record,'PASS-002');
 assert.match(text(answer),/35 دينار أردني/);
 assert.match(text(answer),/غير مؤكدة.*التقديم الإلكتروني/);
 assert.deepEqual(answer.sources[0].fields,['fee']);
 assert.match(answer.sources[0].title,/وزارة الداخلية.*تجديد جواز/);
});
test('Conflicting fields are identified rather than borrowed from another variant or jurisdiction',()=>{
 const corpus=structuredClone(knowledge);
 corpus.readiness.catalog.find(r=>r.id==='PASS-002').fields.fee={status:'conflicting',value:null};
 assert.match(text(ask('رسوم تجديد الجواز في غزة؟',{}, {},corpus)),/المراجع تختلف/);
 assert.doesNotMatch(text(ask('رسوم تجديد الجواز في غزة؟',{}, {},corpus)),/35/);
});
test('Knowledge validation rejects duplicate IDs, wrong fee jurisdiction and untrusted sources',()=>{
 validateAssistantKnowledge(knowledge);
 const corpus=structuredClone(knowledge);
 const rec=corpus.readiness.catalog.find(r=>r.id==='PASS-002');
 rec.fields.fee.value.scope='west_bank';
 assert.throws(()=>validateAssistantKnowledge(corpus),/scoped fee/);
 rec.fields.fee.value.scope='gaza';
 rec.source.url='https://unofficial.example/';
 assert.throws(()=>validateAssistantKnowledge(corpus),/catalog record/);
});
test('Untrusted model cannot change an explicit variant or jurisdiction',()=>{
 const answer=ask('ضاع جوازي وأنا خارج فلسطين',{},{service:'passport',variant:'renew',intent:'fee'});
 assert.equal(answer.route.record,'PASS-005');
 assert.equal(answer.route.jurisdiction,'abroad');
 assert.doesNotMatch(text(answer),/35/);
});
test('Fuzzy service spelling resolves a single mistyped letter',()=>{
 assert.equal(ask('كيف أجدد الجوز في غزة؟').route.record,'PASS-002');
});
test('Same procedure can offer different independently scoped fees',()=>{
 const fixture=structuredClone(knowledge);
 const gaza=fixture.readiness.catalog.find(r=>r.id==='PASS-002');
 fixture.readiness.catalog.push({...gaza,id:'PASS-007',variant:'renew',jurisdiction:'west_bank',aliases:[],
  fields:{fee:{status:'verified',value:{amount:88,currency:'ILS',scope:'west_bank'},source:gaza.source.url}}});
 const first=ask('كم رسوم تجديد الجواز في غزة؟',{}, {},fixture);
 assert.match(text(first),/35 دينار/);
 const changed=ask('طيب بالضفة؟',first.route,{},fixture);
 assert.equal(changed.route.record,'PASS-007');
 assert.match(text(changed),/88 ILS/);
 assert.doesNotMatch(text(changed),/35/);
});
