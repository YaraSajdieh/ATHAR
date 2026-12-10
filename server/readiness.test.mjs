import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {evaluateReadiness,scopedField} from '../dist/readiness-engine.js';
const {readiness:{catalog}}=JSON.parse(readFileSync(new URL('./knowledge.json',import.meta.url)));
const record=id=>catalog.find(r=>r.id===id);
const today='2026-12-10';
const item={id:'test',kind:'official',category:'id',applicability:'yes',owner:'applicant'};
const document={collection:'personal',category:'id',expiry:'2027-01-15'};
const result=(plan={},docs=[document])=>evaluateReadiness({requirements:[item],done:[],walletAllowed:true,collection:'personal',...plan},docs,today);

test('Catalog includes 30 stable records and no nonofficial source URLs',()=>{
 assert.equal(catalog.length,30);
 assert.equal(new Set(catalog.map(r=>r.id)).size,30);
 assert.ok(catalog.every(r=>new URL(r.source.url).hostname.endsWith('.gov.ps')||new URL(r.source.url).hostname.endsWith('.pna.ps')));
});
test('Lost ID never borrows the damaged ID fee or checklist',()=>{
 assert.equal(scopedField(record('ID-002'),'fee','gaza'),null);
 assert.equal(scopedField(record('ID-002'),'documents','gaza'),null);
 assert.equal(scopedField(record('ID-003'),'fee','gaza').amount,7);
});
test('Passport renewal fee is Gaza-scoped and unavailable in the West Bank and abroad',()=>{
 assert.equal(scopedField(record('PASS-002'),'fee','gaza').amount,35);
 for(const scope of ['west_bank','abroad','unknown'])assert.equal(scopedField(record('PASS-002'),'fee',scope),null);
});
test('First ID and second birth certificate retain copy requirements',()=>{
 assert.ok(scopedField(record('ID-001'),'documents','gaza').some(r=>r.owner==='supporter'));
 assert.ok(scopedField(record('CIV-002'),'documents','gaza').some(r=>r.id==='birth-copy'));
 assert.equal(scopedField(record('CIV-002'),'alternatives','gaza'),null);
});
test('Recovery paths, property and licence gaps provide no unsupported claims',()=>{
 assert.equal(catalog.filter(r=>r.group==='recovery').length,6);
 for(const id of ['EXC-001','EXC-002','EXC-003','EXC-004','EXC-005','EXC-006','LAND-002','VEH-002']){
  assert.equal(scopedField(record(id),'documents','west_bank'),null);
  assert.equal(scopedField(record(id),'fee','gaza'),null);
 }
});
test('Wallet comparison disabled does not reveal a matched document',()=>{
 const x=result({walletAllowed:false});
 assert.equal(x.rows[0].status,'verify');
 assert.equal(x.rows[0].document,null);
});
test('Other collections and supporter IDs do not auto-match',()=>{
 assert.equal(result({collection:'family-demo'}).rows[0].status,'not_found');
 assert.equal(result({requirements:[{...item,owner:'supporter'}]}).rows[0].document,null);
});
test('Wallet, missing and physical confirmations remain distinct',()=>{
 assert.equal(result().rows[0].status,'wallet');
 assert.equal(result({},[]).rows[0].status,'not_found');
 assert.equal(result({confirmations:{test:'missing'}}).rows[0].status,'missing');
 assert.equal(result({confirmations:{test:'available'}},[]).percent,100);
});
test('Planned-day expiry, short validity, and expired records are separated',()=>{
 assert.equal(result({date:document.expiry,done:['test']}).rows[0].status,'date_conflict');
 assert.equal(result({date:document.expiry,done:['test']}).percent,0);
 assert.equal(result({},[{...document,expiry:today}]).rows[0].status,'expiring');
 assert.equal(result({},[{...document,expiry:'2026-12-09'}]).rows[0].status,'expired');
});
test('Uploaded files and official manual-only items are never treated as proof',()=>{
 const requirements=[{...item,id:'photo',category:null}];
 assert.equal(result({requirements}).rows[0].status,'verify');
 assert.equal(result({requirements}).percent,0);
 assert.equal(result({requirements,confirmations:{photo:'available'}}).percent,100);
 assert.equal(result({},[{...document,expiry:''}]).rows[0].status,'verify');
});
test('Guidance and inapplicable items are omitted from the official readiness score',()=>{
 const requirements=[item,{...item,id:'guidance',kind:'guidance'},{...item,id:'conditional',applicability:'no'}];
 assert.equal(result({requirements,done:['test']}).percent,100);
 assert.equal(result({requirements:requirements.slice(1)}).percent,null);
 assert.equal(result({requirements:[{...item,applicability:'unknown'}],confirmations:{test:'available'}}).percent,0);
});
