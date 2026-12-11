const {readFileSync,writeFileSync}=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');

const directory=process.argv[2]||process.env.ATHAR_FIXTURES_DIR;
if(!directory)throw Error('Usage: node server/qa/validate-fixtures.cjs PATH_TO_EXTRACTED_PACKAGE');
const read=name=>JSON.parse(readFileSync(path.join(directory,name),'utf8'));
const fixture=read('ATHAR_Test_Cases.json');
const registry=read('ATHAR_Sources.json');
const knowledge=read('ATHAR_Master_Knowledge.json');
const sourceById=new Map(registry.sources.map(source=>[source.source_id,source]));
const services=new Set(knowledge.services.map(row=>row.service_id));
assert.equal(sourceById.size,registry.sources.length,'Duplicate source IDs');

const categories=['identity','passports','civil_status','property','transportation','recovery_travel'];
const seen=new Set(), errors=[], warnings=[], audits=[];
const counter=(items,key)=>Object.fromEntries([...new Set(items.map(key))].map(k=>[k,items.filter(x=>key(x)===k).length]));
const nonempty=s=>typeof s==='string'&&s.trim().length>0;
const meaningful=v=>nonempty(v)||Number.isFinite(v)||typeof v==='boolean'||
 Boolean(v&&typeof v==='object'&&Object.values(v).some(meaningful));
const add=(name,message)=>errors.push({name,message});

function checkSources(ids,name){
 if(!Array.isArray(ids)){add(name,'Source list must be an array');return [];}
 if(new Set(ids).size!==ids.length)warnings.push({name,message:'Repeated source ID'});
 for(const id of ids)if(!sourceById.has(id))add(name,'Unknown source reference '+id);
 return ids.filter(id=>sourceById.has(id));
}
function inspectFixture(item,conversation){
 const id=conversation?item.scenario_id:item.test_id;
 if(!/^(?:\d\d_[MQ]\d{3}|REG_0[1-5])$/.test(id)||seen.has(id))add(id,'Missing, malformed or duplicate ID');
 seen.add(id);
 const regression=item.category==='regression';
 if(!categories.includes(item.category)&&!(conversation&&regression))add(id,'Unsupported fixture category');
 if(item.review_status!==(regression?'acceptance_criteria_not_executed':'unvalidated_research_fixture'))
  add(id,'Fixture incorrectly represented as verified or executed');
 const outerIds=checkSources(item.source_ids,id);
 const turns=conversation?item.turns:[{user:item.question,expected:item.expected_answer_or_behavior}];
 if(!Array.isArray(turns)||!turns.length){add(id,'Expected at least one turn');return;}
 const evidence=new Set(outerIds);
 let expectationTurns=0, expectedClaimsPotentiallySensitive=0;
 for(const [index,raw] of turns.entries()){
  const turn=typeof raw==='string'?{user:raw}:raw||{};
  const name=id+'#'+(index+1);
  if(!nonempty(turn.user)||turn.user.length>900)add(name,'Invalid question or turn');
  const expected=turn.expected??turn.expected_answer;
  if(expected!==undefined){
   if(!meaningful(expected))add(name,'Invalid expected behavior');
   else{
    expectationTurns++;
    if(/(?:\p{Nd}+\s*(?:دينار|شيكل|دولار|ساعة|شهرا?|يوما?|أيام|يوم عمل)|(?:تأشيرة|فيزا|المعبر)\s*(?:متاح|مفتوح)|(?:إجراء|تقديم).{0,12}(?:إلكترون|أونلاين))/u.test(typeof expected==='string'?expected:JSON.stringify(expected)))
     expectedClaimsPotentiallySensitive++;
   }
  }
  if(turn.source_ids)for(const source of checkSources(turn.source_ids,name))evidence.add(source);
 }
 const candidates=[item.original?.service_id,item.original?.expected_service_id,...turns.flatMap(t=>typeof t==='object'&&t?[t.service_id,t.expected_service_id]:[])].filter(nonempty);
 for(const linked of new Set(candidates)){
  if(!services.has(linked)&&!knowledge.services.some(s=>s.origin?.original_service_id===linked))
   warnings.push({name:id,message:'Unresolved service hint '+linked});
 }
 const independentlyReviewed=[...evidence].filter(id=>sourceById.get(id).independent_review);
 audits.push({id,category:item.category,turns:turns.length,expectationTurns,sources:[...evidence],
  independentlyReviewed,expectedClaimsPotentiallySensitive,
  disposition:regression?'behavioral_scenario_not_factual_gold':
   !expectationTurns?'utterance_only':!evidence.size?'unsupported_expectation':
   'research_expectation_requires_field_and_scope_review'});
}
for(const item of fixture.questions)inspectFixture(item,false);
for(const item of fixture.conversation_scenarios)inspectFixture(item,true);
for(const source of registry.sources){
 try{const url=new URL(source.url);if(!['http:','https:'].includes(url.protocol)||url.username||url.password)add(source.source_id,'Unsupported URL');}
 catch{add(source.source_id,'Malformed URL');}
}
const regressions=audits.filter(row=>row.category==='regression');
assert.deepEqual(regressions.map(x=>x.id).sort(),['REG_01','REG_02','REG_03','REG_04','REG_05']);
const result={
 questions:fixture.questions.length,conversations:fixture.conversation_scenarios.length,
 turns:audits.reduce((n,x)=>n+x.turns,0),categoryCounts:counter(audits,x=>x.category),
 questionsWithoutSource:audits.filter(x=>/^\d\d_Q/.test(x.id)&&!x.sources.length).length,
 noExpectations:audits.filter(x=>x.expectationTurns===0).length,
 withIndependentlyReviewedSource:audits.filter(x=>x.independentlyReviewed.length>0).length,
 dispositions:counter(audits,x=>x.disposition),errors,warnings,items:audits
};
writeFileSync(process.env.ATHAR_FIXTURE_AUDIT||'athar-fixture-report.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({...result,items:undefined},null,2));
if(errors.length)process.exitCode=1;
