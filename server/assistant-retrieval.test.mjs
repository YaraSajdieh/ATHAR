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
  assert.match(ask(question).clarification,/ضايعة.*تالفة.*قديمة/u);
  assert.equal(ask(question).route.service,'identity');
 }
 assert.equal(ask('تالفة',ask('كيف اجدد هويتي؟').route).route.record,'ID-003');
});
test('Passport follow-up keeps variant and scope until user explicitly changes them',()=>{
 let first=ask('بدي أجدد جواز سفري');
 assert.match(first.clarification,/وين رح تقدّم/);
 let west=ask('بالضفة',first.route);
 assert.equal(west.route.record,'PASS-191');
 assert.equal(west.route.jurisdiction,'west_bank');
 let requirements=ask('وشو الأوراق اللي بتلزمني؟',west.route);
 assert.deepEqual(requirements.gaps,[{field:'documents',conflict:false}]);
 assert.equal(requirements.evidence.length,0);
 let lost=ask('عندي هوية بس الجواز ضايع',requirements.route);
 assert.equal(lost.route.record,'PASS-199');
 assert.equal(lost.route.jurisdiction,'west_bank');
 let gaza=ask('قصدي بقطاع غزة، قديش الرسوم؟',lost.route);
 assert.equal(gaza.route.jurisdiction,'gaza');
 assert.match(text(gaza),/35/);
});
test('Location of application takes precedence when current location is distinguished',()=>{
 const answer=ask('أنا من غزة وحالياً موجود بالضفة، شو أعمل؟',ask('جوازي منتهي').route);
 assert.equal(answer.route.jurisdiction,'west_bank');
 assert.doesNotMatch(text(answer),/35/);
 assert.doesNotMatch(answer.sources[0].url,/SEQ_ID=40/);
});
test('Use the explicitly named filing location across origins without mixing regional evidence',()=>{
 const correction=ask('أنا من الضفة وحاليا موجود بغزة',ask('جوازي منتهي').route);
 assert.equal(correction.route.jurisdiction,'gaza');
 assert.ok(correction.evidence.some(x=>x.id==='documents'));
 const mission=ask('أنا من غزة وسأقدّم في السفارة بالخارج',correction.route);
 assert.equal(mission.route.jurisdiction,'abroad');
 assert.equal(mission.route.record,'PASS-002');
 assert.equal(mission.evidence.length,0);
});
test('A place of origin alone does not establish the fee jurisdiction',()=>{
 const reply=ask('أنا من غزة وعندي جواز منتهي قديش رسومه؟');
 assert.equal(reply.route.record,'PASS-002');
 assert.equal(reply.route.jurisdiction,undefined);
 assert.match(reply.clarification,/وين رح تقدّم/);
 assert.equal(reply.evidence.length,0);
});
test('A filing location correction after an adversative keeps the expired passport variant',()=>{
 const reply=ask('جوازي منتهي بس رح اقدم بالضفة كم الرسوم؟');
 assert.equal(reply.route.record,'PASS-191');
 assert.equal(reply.route.regionalCase,'expired');
 assert.equal(reply.route.jurisdiction,'west_bank');
 assert.equal(reply.route.intent,'fee');
 assert.equal(reply.evidence.length,0);
 assert.deepEqual(reply.gaps,[{field:'fee',conflict:false}]);
});
test('Do not pick a fee for a single jurisdiction from an unresolved comparison',()=>{
 const reply=ask('قديش الرسوم بغزة والضفة لتجديد جواز؟');
 assert.equal(reply.route.jurisdiction,'unknown');
 assert.match(reply.clarification,/وين رح تقدّم/);
 assert.equal(reply.evidence.length,0);
});
test('Dialect processing-time questions do not cause an unrelated fee answer',()=>{
 for(const question of ['قديش بحتاج وقت عشان أجدد الجواز في غزة؟','قديش وقت استخراج جواز لأول مرة في غزة؟','كم بدي وقت عشان أجدد جوازي في غزة؟']){
  const reply=ask(question);
  assert.equal(reply.route.intent,'duration');
  assert.deepEqual(reply.route.fields,['duration']);
  assert.deepEqual(reply.gaps,[{field:'duration',conflict:false}]);
  assert.doesNotMatch(text(reply),/35/);
 }
});
test('Independent document requests do not apply one document variant to the other',()=>{
 const reply=ask('بدي أجدد هوية وبدي اطلع جواز لأول مرة في غزة');
 assert.equal(reply.route.record,undefined);
 assert.equal(reply.route.variant,'none');
 assert.equal(reply.evidence.length,0);
 assert.match(reply.clarification,/بأي واحدة نبدأ/);
});
test('Two fields in one turn show known and unknown separately with field citations',()=>{
 const answer=ask('كم الرسوم وبقدر أقدم أونلاين لتجديد الجواز في غزة؟');
 assert.equal(answer.route.record,'PASS-002');
 assert.match(text(answer),/35 دينار أردني/);
 assert.deepEqual(answer.gaps,[{field:'online',conflict:false}]);
 assert.deepEqual(answer.sources[0].fields,['fee','authority','location']);
 assert.match(answer.sources[0].title,/وزارة الداخلية.*تجديد جواز/);
});
test('Optional card claims carry their own source without duplicating links',()=>{
 const fixture=structuredClone(knowledge);
 const rec=fixture.readiness.catalog.find(r=>r.id==='PASS-002');
 const url='https://www.mofa.pna.ps/';
 rec.fields.fee.source=url;
 rec.fields.duration={status:'verified',source:url,checkedAt:'2026-12-09',value:['يوم واحد','One day']};
 const answer=ask('شو الأوراق المطلوبة لتجديد الجواز في غزة؟',{}, {},fixture);
 assert.equal(answer.serviceCard.fee.amount,35);
 assert.equal(answer.serviceCard.duration,'يوم واحد');
 assert.equal(answer.sources.length,2);
 const secondary=answer.sources.find(source=>source.url===url);
 assert.deepEqual(secondary.fields,['fee','duration']);
 assert.equal(secondary.authority,'وزارة الخارجية الفلسطينية');
 assert.equal(secondary.verifiedAt,null);
});
test('Conflicting fields are identified rather than borrowed from another variant or jurisdiction',()=>{
 const corpus=structuredClone(knowledge);
 corpus.readiness.catalog.find(r=>r.id==='PASS-002').fields.fee={status:'conflicting',value:null};
 assert.deepEqual(ask('رسوم تجديد الجواز في غزة؟',{}, {},corpus).gaps,[{field:'fee',conflict:true}]);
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
 delete fixture.assistantRegional;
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

test('Lost-ID law is independent of filing jurisdiction without borrowing local processes',()=>{
 const first=ask('ضاعت هويتي، شو أعمل؟');
 assert.equal(first.route.record,'ID-002');
 assert.match(first.clarification,/الضفة الغربية.*قطاع غزة/);
 assert.match(text(first),/أقرب مركز شرطة.*15 يومًا/);
 assert.doesNotMatch(JSON.stringify(first),/2764/);
 const west=ask('بالضفة',first.route);
 assert.equal(west.route.record,'ID-038');
 assert.equal(west.route.jurisdiction,'west_bank');
 assert.match(text(west),/ماذا ينص القانون/);
 const fee=ask('وقديش الرسوم؟',west.route);
 assert.equal(fee.route.jurisdiction,'west_bank');
 assert.deepEqual(fee.gaps,[{field:'fee',conflict:false}]);
 assert.equal(fee.evidence.length,0);
 assert.match(fee.sources[0].url,/Details\/38$/);
 assert.doesNotMatch(text(fee),/24 دينار|7 دينار/);
});

test('An unknown service jurisdiction still triggers a filing question',()=>{
 assert.match(ask('بدي أطلع رخصة لأول مرة').clarification,/وين رح تقدّم/);
});

test('Overseas ID guidance uses the scope-specific article only when applicable',()=>{
 const noScope=ask('ضاعت هويتي');
 assert.doesNotMatch(text(noScope),/المادة 46/);
 const overseas=ask('بدي أقدم عبر السفارة',noScope.route);
 assert.equal(overseas.route.jurisdiction,'abroad');
 assert.match(text(overseas),/المادة 46/);
 assert.match(text(overseas),/الممثليات الفلسطينية/);
});

test('Local dialect maps lost IDs and a newborn registration without model hints',()=>{
 assert.equal(ask('ضيعت هويتي شو أعمل؟').route.record,'ID-002');
 const birth=ask('ابني انولد من أسبوع، كيف بسجل الميلاد؟');
 assert.equal(birth.route.record,'CIV-003');
 assert.match(text(birth),/عشرة أيام/);
});
