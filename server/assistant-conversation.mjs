const conversationCategories={
 identity:'identity',passport:'passport',birth:'civil_affairs',death:'civil_affairs',family:'civil_affairs',
 marriage:'civil_affairs',property:'property',vehicle:'transportation',license:'transportation',
 travel:'recovery_travel',other:'recovery_travel',local:'wallet_readiness'
};
const exampleActs=new Set(['clarify_variant','clarify_scope','clarify_document','gap','verified','legal','guidance','local']);
const exampleTokens=value=>assistantWords(assistantNormalize(value));
const exampleOverlap=(tokens,query)=>[...tokens].reduce((score,token)=>score+Number(query.has(token)),0);
const conversationalText=value=>typeof value==='string'&&Boolean(value.trim())&&value.length<=480;

export function validateGoldenDataset(dataset,knowledge){
 const categories=new Set(Object.values(conversationCategories));
 const catalog=[...knowledge.readiness.catalog,...(knowledge.assistantRegional||[])];
 const records=new Set(catalog.map(record=>record.id));
 const knownFields=new Set(catalog.flatMap(record=>Object.keys(record.fields)));
 const examples=dataset.examples, conversations=dataset.conversations;
 if(dataset.language!=='ar-PS'||examples?.length!==70||conversations?.length!==30)throw new Error('Incomplete golden dataset');
 const counts=new Map(), ids=new Set();
 for(const example of examples){
  const {id,category,service,act,fields,question,answer,records:refs}=example;
  if(ids.has(id)||!categories.has(category)||!Object.hasOwn(conversationCategories,service)||!exampleActs.has(act)||
   !Array.isArray(fields)||fields.some(field=>!knownFields.has(field))||
   !conversationalText(question)||!conversationalText(answer)||!Array.isArray(refs)||refs.some(ref=>!records.has(ref)))
   throw new Error('Invalid conversation example '+id);
  ids.add(id);
  counts.set(category,(counts.get(category)||0)+1);
 }
 if([...categories].some(category=>counts.get(category)!==10))throw new Error('Unbalanced golden dataset');
 for(const {id,category,turns} of conversations){
  if(ids.has(id)||!categories.has(category)||!Array.isArray(turns)||turns.length<3||
   turns.some(turn=>!conversationalText(turn.user)||!conversationalText(turn.assistant)))throw new Error('Invalid golden conversation '+id);
  ids.add(id);
 }
}

// Examples inform presentation only. They never enter the evidence, citation,
// routing, verification or source-search paths.
const exampleIndexes=new WeakMap();
export function retrieveConversationExamples(dataset,{route,turns,lang,missing,direct}){
 const category=conversationCategories[route.service];
 if(lang!=='ar'||!category||route.pending)return [];
 let index=exampleIndexes.get(dataset);
 if(!index){
  index=dataset.examples.map(example=>({...example,tokens:exampleTokens(example.question),
   jurisdiction:assistantJurisdiction(assistantNormalize(example.question))}));
  exampleIndexes.set(dataset,index);
 }
 const fields=route.fields||[];
 const current=exampleTokens(turns.at(-1));
 const prior=exampleTokens(turns.at(-2));
 const relevantActs=fields.length?(direct?['verified','legal','guidance']:['gap','guidance']):['guidance','verified','gap','legal'];
 const scored=index.filter(example=>example.category===category&&example.service===route.service&&
  relevantActs.includes(example.act)&&(!fields.length||example.fields.some(field=>fields.includes(field)))&&
  (!route.jurisdiction||example.jurisdiction==='unknown'||!example.jurisdiction||example.jurisdiction===route.jurisdiction)&&
  (example.variant==='none'||route.variant==='none'||example.variant===route.variant))
  .map(example=>({example,score:4*Number(example.variant===route.variant)+3*exampleOverlap(example.tokens,current)+exampleOverlap(example.tokens,prior)}))
  .sort((a,b)=>b.score-a.score);
 const examples=scored.slice(0,2).map(({example})=>({
  id:example.id,user:example.question,assistant:example.answer,act:example.act
 }));
 // A contextual exchange can illustrate a short follow-up better than a second
 // stand-alone example. Require matching vocabulary in both neighboring turns.
 if(fields.length&&turns.length>1&&current.size<5&&prior.size){
  const matches=dataset.conversations.filter(item=>item.category===category);
  let best;
  for(const item of matches)for(let i=1;i<item.turns.length;i++){
   const turn=item.turns[i], previous=item.turns[i-1];
   const userMatch=exampleOverlap(exampleTokens(turn.user),current);
   const previousMatch=exampleOverlap(exampleTokens(previous.user),prior);
   if(!userMatch||previousMatch<2||userMatch+previousMatch<4)continue;
   const score=2*userMatch+previousMatch;
   if(!best||score>best.score)best={score,id:item.id,previousUser:previous.user,user:turn.user,assistant:turn.assistant};
  }
  if(best){
   const {score,...example}=best;
   examples.splice(1,1,{...example,act:missing.length?'gap':'follow_up'});
  }
 }
 return examples.slice(0,2);
}

function compactCivicReply({route,record,clarification,turns,context,facts,missing,keep,notices,sources,parts=[],lang}){
 const fields=route.fields;
 const direct=fields.length>0&&fields.some(field=>facts.some(fact=>fact.id===field));
 const sameCase=!context.pending&&context.service===route.service&&context.variant===route.variant&&
  context.jurisdiction===route.jurisdiction&&(context.filingDocumentType||null)===(route.filingDocumentType||null);
 const prior=new Set(sameCase?context.shown||[]:[]);
 const actualQuestion=assistantNormalize(turns.at(-1));
 const wantsLaw=/قانون|ماده|legal|article|by law/u.test(actualQuestion);
 const canonical=new Map(parts.map(part=>[part.ref,part]));
 const render=fact=>canonical.has(fact.id)?hybridPartBlocks(canonical.get(fact.id),lang):hybridSourceBlocks([fact],lang);
 const legalQuestion=wantsLaw&&!fields.length&&facts.some(fact=>fact.scope==='general_legal');
 const relevant=facts.filter(fact=>{
  if(clarification)return fact.scope==='general_legal'&&(wantsLaw||
   context.pending!=='variant'&&route.variant==='lost'&&route.pending==='jurisdiction');
  if(fact.scope==='general_legal')return wantsLaw||(!fields.length&&!prior.has(fact.id)&&
   !(context.pending==='jurisdiction'&&missing.advice.length&&!facts.some(item=>item.scope==='procedure')))||
   !direct&&fields.some(field=>['documents','steps','duration','location'].includes(field));
  if(legalQuestion)return false;
  if(fields.includes(fact.id))return true;
  if(fact.id==='contact')return (!direct||fields.length===0)&&!prior.has('contact');
  if(fact.id==='authority')return !missing.contacts.length&&(!fields.length||!direct);
  return !fields.length;
 });
 // Broad guidance leads with the relevant process; named contacts remain
 // available if the question cannot be answered with confirmed requirements.
 const preferred=fields.length?fields:['steps','documents','application','location','authority','contact'];
 const priority=fact=>preferred.indexOf(fact.id)===-1?preferred.length:preferred.indexOf(fact.id);
 relevant.sort((a,b)=>priority(a)-priority(b));
 const alreadyConfirmed=new Set(relevant.map(fact=>fact.id));
 const advice=legalQuestion?[]:missing.advice.filter((fact,index)=>index===0||!fields.length||fields.length>1||
  route.service==='property'&&route.variant==='transfer'&&fields.includes('documents'));
 const guidance=advice.flatMap(render);
 const body=relevant.flatMap(fact=>{
  // The phone line is useful for a gap. The full directory text remains
  // available for a contact request and via its official citation.
  if(fact.id==='contact'&&!fields.includes('contact')){
   const line=fact.lines[0];
   const hotline=line.match(/^(?:استعلامات الوزارة|(?:The )?[Pp]ublic inquiries|Ministry inquiries)(?:[^.!؟؛;])*?(?:\s\d{3})(?=[.؛;, ]|$)/u)?.[0];
   if(hotline)return [{type:'answer',text:hotline+'.',claim:fact.id,kind:'official'}];
  }
  return render(fact);
 });
 const boilerplate=lang==='ar'?/^نطاق المعلومات الموثقة:/u:/^Verified information applies to /u;
 const recovery=record?.group==='recovery';
 const structural=keep.filter(block=>block.claim!=='legal_heading'&&!boilerplate.test(block.text)&&
  !(recovery&&block.type==='heading'))
  .map(block=>recovery&&block.type==='step'?{...block,kind:'suggestion'}:block);
 const limits=notices.filter(block=>!(block.legalLimit&&!relevant.some(fact=>fact.scope==='general_legal'))&&
  (!legalQuestion||block.legalLimit));
 let blocks;
 if(clarification)blocks=[...structural,...body,...limits];
 else if(recovery&&!legalQuestion)blocks=[...structural,...body,...limits];
 else if(!direct&&fields.length)blocks=[...limits.filter(block=>!block.legalLimit),...guidance,...body,...structural,
  ...limits.filter(block=>block.legalLimit)];
 else blocks=[...body,...structural,...guidance,...limits];
 const seen=new Set();
 blocks=blocks.filter(block=>{
  const key=assistantNormalize(block.text);
  if(seen.has(key))return false;
  seen.add(key);
  return true;
 });
 for(const block of blocks)if(block.claim)alreadyConfirmed.add(block.claim);
 const visibleSources=hybridPublicSources(sources,[],alreadyConfirmed);
 const included=[...alreadyConfirmed];
 return {blocks,sources:visibleSources,included,shown:[...new Set([...included,...prior])].slice(0,12)};
}
