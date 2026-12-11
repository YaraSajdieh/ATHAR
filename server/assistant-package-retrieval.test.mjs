import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {researchAssistantEvidence} from './assistant-package-retrieval.mjs';
import {validateResearchKnowledge} from './research-knowledge.mjs';

const knowledge=JSON.parse(readFileSync(new URL('./research-knowledge.json',import.meta.url)));
const legacy=JSON.parse(readFileSync(new URL('./knowledge.json',import.meta.url)));
const now=Date.UTC(2026,11,11,12);
const base={intent:'procedure',service:'passport',variant:'renew',jurisdiction:'west_bank',fields:[]};
const query=(route={},turns=['كيف اجدد جوازي'])=>researchAssistantEvidence(knowledge,{
 route:{...base,...route},turns,now,readinessCatalog:legacy.readiness.catalog
});
test('The package schema rejects duplicate IDs, dangling sources and unreviewed promotions',()=>{
 validateResearchKnowledge(knowledge,legacy.readiness.catalog);
 assert.deepEqual(knowledge.stats,{records:153,team:134,discoveryOnly:15,supplementary:4,sources:83,confirmedFields:36});
 const duplicate=structuredClone(knowledge);
 duplicate.records.push(duplicate.records[0]);
 assert.throws(()=>validateResearchKnowledge(duplicate,legacy.readiness.catalog),/Invalid research record/);
 const unmapped=structuredClone(knowledge);
 unmapped.records[0].sourceIds.push('SRC_000000000000');
 assert.throws(()=>validateResearchKnowledge(unmapped,legacy.readiness.catalog),/Invalid research record/);
 const unreviewed=structuredClone(knowledge);
 const promoted=unreviewed.records.find(record=>record.id==='PASS-GZ-RENEW-01').fields.fee;
 unreviewed.sources[promoted.sourceIds[0]].review.contentReviewed=false;
 assert.throws(()=>validateResearchKnowledge(unreviewed,legacy.readiness.catalog),/Unverified research promotion/);
});
test('West Bank passport renewal answers with the actual scoped authority and 138, without Gaza evidence',()=>{
 const answer=query({fields:['location']},['كيف اجدد جوازي','الضفة الغربية','وين أقدم الطلب؟']);
 assert.equal(answer.record.id,'PASS-WB-RENEW-01');
 assert.deepEqual(answer.evidence.map(item=>item.id),['authority','contact']);
 assert.match(answer.evidence.find(item=>item.id==='contact').lines.join(' '),/138/);
 assert.match(answer.sources[0].url,/moi.pna.ps/);
 assert.equal(answer.evidence[0].checkedAt,'2026-12-11');
 assert.equal(answer.readinessId,null);
 assert.ok(answer.qualified.some(item=>item.id==='location'&&item.lines?.length&&item.sources.every(source=>source.scope==='west_bank')));
 for(const [field,question] of [['documents','شو الأوراق المطلوبة؟'],['fee','كم الرسوم؟']]){
  const followup=query({fields:[field]},[question]);
  assert.equal(followup.record.id,answer.record.id);
  assert.equal(followup.evidence.some(item=>item.id===field),false);
  assert.ok(followup.gaps.some(gap=>gap.field===field));
 }
});
test('Exact Gaza ordinary passport evidence retains the directly matching readiness link',()=>{
 const answer=query({jurisdiction:'gaza',fields:['fee']});
 assert.equal(answer.record.id,'PASS-GZ-RENEW-01');
 assert.deepEqual(answer.evidence.find(item=>item.id==='fee').lines,['35 JOD']);
 assert.equal(answer.readinessId,'PASS-002');
 assert.equal(answer.sources[0].scope,'gaza');
});
test('Salfit biometric care stays in its locality and cannot claim a current fee',()=>{
 const route={documentType:'palestinian_biometric_passport',fields:['location','fee']};
 const local=query({...route,locality:'سلفيت'});
 assert.equal(local.record.id,'AUDIT_SAL_BIO_PASS');
 assert.deepEqual(local.evidence.find(item=>item.id==='location').lines,['مديرية داخلية سلفيت في وسط مدينة سلفيت']);
 assert.ok(local.sources.some(s=>new URL(s.url).hostname==='salfeet.plo.ps'));
 assert.equal(local.evidence.some(item=>item.id==='fee'),false);
 assert.equal(local.readinessId,null);
 assert.equal(query(route).record,null);
 assert.equal(query({...route,locality:'نابلس'}).evidence.length,0);
});
test('Exclude unrelated foreign classes, geography and pending slot facts',()=>{
 assert.equal(query({documentType:'jordanian_temporary_passport'}).evidence.length,0);
 assert.equal(query({jurisdiction:'abroad',fields:['fee']}).evidence.some(item=>item.id==='fee'),false);
 assert.equal(query({pending:'jurisdiction',jurisdiction:undefined,fields:['fee']}).evidence.length,0);
 assert.equal(query({intent:'wallet'}).record,null);
});
test('Fee becomes unavailable after freshness expires, without overriding contacts',()=>{
 const answer=researchAssistantEvidence(knowledge,{route:{...base,jurisdiction:'gaza',fields:['fee']},now:now+31*86_400_000});
 assert.equal(answer.evidence.some(fact=>fact.id==='fee'),false);
 assert.ok(answer.gaps.some(item=>item.field==='fee'&&item.status==='outdated'));
 assert.ok(answer.evidence.some(item=>item.id==='authority'));
});
test('Conflicting verified amounts do not produce a guessed fee',()=>{
 const cust=structuredClone(knowledge);
 const first=cust.records.find(r=>r.id==='PASS-GZ-RENEW-01');
 cust.records.push({...first,id:'SYNTHETIC_GAZA_FEE',fields:{fee:{...first.fields.fee,value:{amount:76,currency:'JOD'}}}});
 const answer=researchAssistantEvidence(cust,{route:{...base,jurisdiction:'gaza',fields:['fee']},now});
 assert.equal(answer.evidence.some(item=>item.id==='fee'),false);
 assert.ok(answer.gaps.some(item=>item.field==='fee'&&item.status==='conflicting'));
});
test('Arabic normalization and lexical ranking give a metadata proposal without authority for pending scopes',()=>{
 const records=[
  {id:'DISCOVERY',title:['بدل فاقد للهوية الفلسطينية','Lost Palestinian ID'],aliases:['هويتي ضاعت'],category:'starter_reference',discoveryOnly:true,service:'identity',variant:'lost',documentClass:'palestinian_identity_card',jurisdiction:'west_bank',fields:{}},
  {id:'IDENTITY',title:['بدل فاقد للهوية الفلسطينية','Lost Palestinian identity'],aliases:['هويتي ضاعت'],category:'identity',service:'identity',variant:'lost',documentClass:'palestinian_identity_card',jurisdiction:'west_bank',fields:{}},
  {id:'PASSPORT',title:['إصدار جواز فلسطيني','First Palestinian passport'],aliases:['اول جواز'],category:'passports',service:'passport',variant:'first',documentClass:'palestinian_passport',jurisdiction:'west_bank',fields:{}},
  {id:'FOREIGN',title:['وثائق ميلاد أجنبية','Foreign birth record'],aliases:['استخراج جديد'],category:'civil_status',service:'birth',variant:'first',documentClass:'foreign_birth_certificate',jurisdiction:'west_bank',fields:{}}
 ];
 const answer=researchAssistantEvidence({records,sources:{}},{route:{service:'none',variant:'none',pending:'service'},
  turns:['هُوِيَّتي ضاعت']});
 assert.equal(answer.record?.id,'IDENTITY');
 assert.deepEqual(answer.evidence,[]);
});
