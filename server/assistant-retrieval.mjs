// The catalog was previously curated from the research PDF and checked against
// government sources. Index local titles and aliases without importing PDF prose.
const assistantVariants={
 'ID-001':'first','ID-002':'lost','ID-003':'damaged','ID-004':'renew','ID-005':'correction',
 'PASS-001':'first','PASS-002':'renew','PASS-003':'lost','PASS-004':'damaged','PASS-005':'lost','PASS-006':'correction',
 'CIV-001':'first','CIV-002':'duplicate','CIV-003':'register','CIV-004':'register','CIV-005':'first',
 'CIV-006':'review','CIV-007':'review','CIV-008':'correction',
 'LAND-001':'first','LAND-002':'lost','LAND-003':'authority',
 'VEH-001':'first','VEH-002':'renew','VEH-003':'lost'
};
const recordVariant=record=>record.variant||assistantVariants[record.id];
const assistantScopes=['gaza','west_bank','abroad'];
const scopeLabels={gaza:['قطاع غزة','Gaza'],west_bank:['الضفة الغربية','the West Bank'],abroad:['خارج فلسطين','abroad']};
const assistantFields={
 documents:['الوثائق المطلوبة','Required documents'],steps:['خطوات التقديم','Application steps'],
 fee:['الرسوم','Fee'],duration:['مدة الإنجاز','Processing time'],location:['مكان التقديم','Application location'],
 online:['التقديم الإلكتروني','Online application'],eligibility:['الأهلية','Eligibility'],
 alternatives:['البدائل المقبولة','Accepted alternatives'],authority:['الجهة المختصة','Responsible authority'],
 application:['طريقة التقديم','Application method']
};
const assistantAuthorities={
 interior:['وزارة الداخلية الفلسطينية','Palestinian Ministry of Interior'],
 land:['سلطة الأراضي الفلسطينية','Palestinian Land Authority'],
 portal:['بوابة الخدمات الحكومية الفلسطينية','Palestinian government services portal'],
 foreign:['وزارة الخارجية الفلسطينية','Palestinian Ministry of Foreign Affairs']
};
const serviceTerms={
 identity:/هويت|هويه|بطاق[هة] شخصي|national id|identity card|\bmy id\b|\blost id\b/u,
 passport:/جواز|passport/u,birth:/ميلاد|مولود|birth/u,
 family:/سجل عائل|دفتر عائل|family record/u,marriage:/زواج|طلاق|marriage|divorce/u,
 license:/رخص|driver.?s licen|driving licen/u,property:/كوشان|عقار|ملكيه|سند تسجيل|land deed|property/u,
 travel:/سفر|travel|trip/u
};
function assistantNormalize(input){
 return String(input||'').normalize('NFKD').toLowerCase().replace(/\p{Mark}|ـ/gu,'')
  .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
  .replace(/[^\p{Letter}\p{Number}]+/gu,' ').trim();
}
const assistantWords=text=>new Set(text.split(' ').filter(word=>word.length>=3&&!['بدي','كيف','عندي','لازم','can','the','what','how','for'].includes(word)));
function passportCorrection(knowledge){
 const entry=knowledge.records.find(r=>r.id==='passport-correction');
 if(!entry||!officialAssistantUrl(entry.url)||!entry.verifiedAt)return [];
 // Compatibility for the already sourced, Gaza-only correction procedure.
 return [{
  id:'PASS-006',base:'passport',group:'passport',title:entry.title,aliases:['تصحيح الجواز','تعديل بيانات الجواز','passport correction'],
  jurisdiction:'gaza',source:{url:entry.url,checkedAt:entry.verifiedAt},
  fields:{
   documents:{status:'verified',source:entry.url,value:entry.documents.map(label=>({label}))},
   fee:{status:'verified',source:entry.url,value:{amount:entry.fee,currency:'JOD',scope:'gaza'}}
  },legacy:true
 }];
}
function indexedRecords(knowledge) {
 return [...knowledge.readiness.catalog,...passportCorrection(knowledge)].map(r=>({r,aliases:[...r.title,...r.aliases].map(assistantNormalize)}));
}
function assistantJurisdiction(text){
 const scopeNames=[
  ['gaza',/غزه|\bgaza\b/u],['west_bank',/الضفه|\bwest bank\b/u],
  ['abroad',/خارج فلسطين|برا فلسطين|بالخارج|القنصلي|السفاره|\babroad\b|consulat|embass/u]
 ];
 const find=value=>scopeNames.filter(([,pattern])=>pattern.test(value)).map(([scope])=>scope);
 // Origin is biographical context, even when it is the only named region.
 text=text.replace(/(?:^| )(?:انا (?:اصلا |بالاصل )?من|اصلي من|انا من سكان|i (?:am |m )?from|originally from) (?:قطاع غزه|غزه|الضفه(?: الغربيه)?|gaza|(?:the )?west bank)(?= |$)/gu,' ');
 const scopes=find(text);
 if(scopes.length<2)return scopes[0];
 // A place of origin does not override a stated filing location; comparisons stay unresolved.
 const filing=text.match(/(?:^| )(?:و?(?:بقدم|بقدمها|اقدم|ساقدم|سوف اقدم|التقديم)|apply in|apply at|filing in|file in) (.+)/u);
 const current=text.match(/(?:^| )(?:حاليا|هلا|هلقيت|موجود(?:ه)?|currently|now in) (.+)/u);
 const directed=filing||current;
 if(!directed)return 'unknown';
 const named=find(directed[1].split(/ (?:وانا من|وانا اصلا من|وانا بالاصل من|اصلي من|but i am from|although i am from) /u)[0]);
 return named.length===1?named[0]:'unknown';
}
function requestedFields(text){
 const duration=/مده|(?:كم|قديش)(?: [\p{Letter}]+){0,3} (?:وقت|الوقت|يوم|ايام|ساعه|ساعات)|قديش (?:بطول|بتطول|بوخذ|بياخذ)|processing time|how long/u;
 const fields=[
  ['fee',/رسوم|تكلف|كم السعر|fee|cost|how much/u],
  ['duration',duration],
  ['documents',/الاوراق|وراق.*(لازم|تلزم)|الوثايق|الوثائق|مستند|شروط|متطلبات|what.*documents|requirement|paperwork/u],
  ['location',/(?:^| )(?:وين|اين)(?: |$)|\bwhere\b|location/u],['online',/اونلاين|اون لاين|الكترون|online/u],
  ['alternatives',/بديل|بدائل|بدون الاصل|ما معي الاصل|without.*original|alternativ/u],
  ['authority',/الجهه (?:المسؤوله|المختصه)|responsible authority|which agency/u],
  ['eligibility',/اهلي|eligib/u]
 ].map(([field,pattern])=>({field,position:text.search(pattern)})).filter(item=>item.position!==-1)
  .sort((a,b)=>a.position-b.position).map(item=>item.field);
 if(!fields.length&&/قديش/u.test(text))fields.push('fee');
 return fields;
}
function oneEditApart(a,b){
 if(Math.abs(a.length-b.length)>1)return false;
 let left=0,right=0,edits=0;
 while(left<a.length&&right<b.length){
  if(a[left]===b[right]){left++;right++;continue;}
  if(++edits>1)return false;
  if(a.length>=b.length)left++;
  if(a.length<=b.length)right++;
 }
 return edits+(a.length-left)+(b.length-right)<=1;
}
const typoTerms={
 identity:['الهويه','البطاقه'],passport:['الجواز','جوازي','passport'],
 birth:['الميلاد','ميلاد'],license:['الرخصه','رخصتي','licence']
};
function typoService(text){
 const words=[...assistantWords(text)].filter(w=>w.length>=5);
 return Object.keys(typoTerms).find(service=>words.some(word=>typoTerms[service].some(term=>oneEditApart(word,term))));
}
function assistantCase(text,service){
 if(/ضاع|ضياع|ضايع|ضيعت|فقد|فاقد|مفقود|lost|missing/u.test(text))return service==='birth'?'duplicate':'lost';
 if(/تالف|تلف|ممزع|damag/u.test(text))return 'damaged';
 if(/تصحيح|تعديل|صحح|correct|mismatch/u.test(text))return 'correction';
 if(/لاول|اول مره|(?:^| )جديد(?: |$)|first|initial/u.test(text))return 'first';
 if(/جدد|تجديد|منتهي|انته|بالي|renew|expir/u.test(text))return 'renew';
 if(service==='birth'&&/نسخه ثانيه|نسخه بديله|duplicate|second copy/u.test(text))return 'duplicate';
 if(service==='birth'&&/(?:تسجيل|اسجل|بسجل|نسجل|register).*(?:ميلاد|مولود|ولاده|birth)/u.test(text))return 'register';
 return 'none';
}
const recoveryMatch=text=>[
 ['EXC-001',/(كل|جميع|عده) (اوراق|وراق|وثايق|وثائق)|multiple.*documents|all.*(?:documents|papers)|وثايق.*مفقوده/u],
 ['EXC-002',/(تلف|انحرق|تدمر).*(نزوح|حرب)|destroyed.*(?:war|displacement)/u],
 ['EXC-005',/اختلاف.*(?:الاسم|اسمي|البيانات|الوثايق|الوثائق|تاريخ)|conflict.*(?:name|documents)|mismatch.*(?:name|documents)/u]
].find(([,pattern])=>pattern.test(text))?.[0];
function assistantRank(index,text,service,variant,scope,hint){
 const words=assistantWords(text);
 return index.map(({r,aliases})=>{
  const v=recordVariant(r);
  let score=0;
  if(service!=='none'&&r.base===service)score+=8;
  if(variant!=='none'&&v===variant)score+=7;
  if(r.id===hint)score+=9;
  if(assistantScopes.includes(scope)&&r.jurisdiction===scope)score+=12;
  for(const alias of aliases){
   if(alias.length>=9&&text.includes(alias)){score+=12;break;}
  }
  const overlap=new Set(aliases.flatMap(a=>[...assistantWords(a)].filter(w=>words.has(w))));
  score+=Math.min(overlap.size,4);
  if(r.id==='PASS-005')score+=scope==='abroad'?9:-15;
  if(r.id==='PASS-003'&&scope==='abroad')score-=12;
  if(service!=='none'&&r.base!==service&&r.group!=='recovery')score-=12;
  if(variant!=='none'&&v&&v!==variant)score-=9;
  return {r,score};
 }).sort((a,b)=>b.score-a.score);
}
function separateRequests(text){
 const topics=Object.entries(serviceTerms).filter(([id,pattern])=>id!=='travel'&&pattern.test(text));
 if(topics.length<2)return false;
 const clauses=text.split(/ (?=(?:و(?:بدي|بدنا|اريد|عايز|حاب|كيف|شو|وين|قديش|كم|كمان|ايضا)|كمان|and (?:also|how|what|where|i (?:need|want))))/u);
 return clauses.length>1&&clauses.every(clause=>topics.some(([,pattern])=>pattern.test(clause)));
}
const clarificationChoices={
 jurisdiction:[['الضفة الغربية','West Bank'],['قطاع غزة','Gaza'],['خارج فلسطين','Abroad']],
 identity:[['مفقودة','Lost'],['تالفة','Damaged'],['قديمة','Worn'],['تعديل البيانات','Change details'],['إصدار لأول مرة','First issuance']],
 passport:[['إصدار لأول مرة','First issuance'],['تجديد','Renewal'],['مفقود','Lost'],['تالف','Damaged'],['تعديل البيانات','Change details']],
 service:[['الهوية الشخصية','Identity card'],['جواز السفر','Passport'],['شهادة الميلاد','Birth certificate'],['رخصة القيادة','Driving licence']]
};
function clarificationSlot(text){
 const answer=text.replace(/^(?:(?:قصدي|قصدت|يعني|هي|هو|بالنسبه الي|i mean|it is|it s) )+/u,'');
 if(/^(?:مفقوده?|ضايعه?|ضاعت?|بدل فاقد|lost|missing)$/u.test(answer))return 'lost';
 if(/^(?:تالفه?|تلفت?|ممزقه?|بدل تالف|damaged)$/u.test(answer))return 'damaged';
 if(/^(?:قديمه?|باليه?|منتهيه?|تجديد|worn|expired|renew|renewal)$/u.test(answer))return 'renew';
 if(/^(?:تعديل(?: البيانات| الاسم)?|تصحيح(?: البيانات| الاسم)?|change details|correct details|correction)$/u.test(answer))return 'correction';
 if(/^(?:اول مره|لاول مره|اصدار لاول مره|first(?: issuance)?)$/u.test(answer))return 'first';
 return 'none';
}
function shortScope(text){
 const answer=text.replace(/^(?:(?:قصدي|قصدت|يعني|i mean|in|في) )+/u,'');
 if(/^(?:ب?(?:قطاع )?غزه|gaza)$/u.test(answer))return 'gaza';
 if(/^(?:ب?(?:ال)?ضفه(?: الغربيه)?|(?:the )?west bank)$/u.test(answer))return 'west_bank';
 if(/^(?:خارج فلسطين|برا فلسطين|بالخارج|(?:ال)?سفاره|(?:ال)?بعثه|abroad|outside palestine|embassy)$/u.test(answer))return 'abroad';
 return undefined;
}
const assistantIndexes=new WeakMap();
export function retrieveAssistant(knowledge,{turns,context={},semantic={},lang='ar'}){
 const t=(ar,en)=>lang==='ar'?ar:en;
 const text=assistantNormalize(turns.at(-1));
 const earlier=assistantNormalize(turns.at(-2));
 const focal=text.split(/ (?:بس|لكن|انما|but) /u).at(-1);
 const priorPending=['variant','jurisdiction','service','ambiguous'].includes(context.pending)?context.pending:null;
 const selectingService=priorPending==='ambiguous'||priorPending==='service';
 const previousService=!selectingService&&context.service&&context.service!=='none'?context.service:undefined;
 const earlierService=!selectingService&&Object.keys(serviceTerms).find(service=>serviceTerms[service].test(earlier));
 const focalService=Object.keys(serviceTerms).find(service=>serviceTerms[service].test(focal));
 const explicitService=focalService||
  Object.keys(serviceTerms).find(service=>serviceTerms[service].test(text))||(!previousService&&typoService(text));
 const activeService=previousService||earlierService;
 const explicitScope=shortScope(text)||assistantJurisdiction(text);
 const sameTopic=!explicitService||!activeService||explicitService===activeService;
 const scope=explicitScope||(sameTopic&&!selectingService?(context.jurisdiction||assistantJurisdiction(earlier)):undefined);
 const permissionIntent=/صور|ملف pdf|ocr|scan.*document/u.test(text)&&/فحص|تحلل|تقرا|scan|analy/u.test(text)?'analysis':
  /(?:اريد|جيب|اعرض|ورجيني|show).*(?:اختي|اخوي|ابني|زوجتي|اختك|sister|brother).*(?:بيانات|رقم)|(?:بيانات|رقم|معلومات).*(?:اختي|اخوي|زوجتي|sister|brother)/u.test(text)?'family_private':
  /تذكير|reminder|notification/u.test(text)?'reminders':
  /جاهز|جاهزي|شو ناقصني|ايش ناقص|الوثايق الناقص|الوثائق الناقص|what am i missing|readiness|ready.*travel/u.test(text)?'readiness':
  /شو المعاملات.*ما خلص|خططي|saved plans|my plans/u.test(text)?'plans':
  /الوثايق.*انتها|الوثائق.*تنتهي|expiring.*documents|expiry dates/u.test(text)?'expiry':
  /المحفظه|my wallet|وثايقي المسجله/u.test(text)?'wallet':null;
 const service=explicitService||activeService||
  (semantic.service&&semantic.service!=='none'?semantic.service:'none');
 const slot=priorPending==='variant'||!explicitService&&activeService?clarificationSlot(text):'none';
 const confirmedFocal=focal.replace(/(?:^| )(?:مش|مو|غير|ليست?|not) (?:مفقوده?|ضايعه?|تالفه?|قديمه?|باليه?|lost|missing|damaged|worn)(?= |$)/gu,' ');
 const focalVariant=slot==='lost'&&service==='birth'?'duplicate':slot!=='none'?slot:assistantCase(confirmedFocal,service);
 const earlierClause=focal===text?'':text.slice(0,text.length-focal.length);
 // A contrast clause may correct only where to file and leave the procedure intact.
 const variantText=focalVariant==='none'&&!focalService&&serviceTerms[service]?.test(earlierClause)?
  assistantCase(earlierClause,service):focalVariant;
 const canReuseVariant=sameTopic&&!selectingService&&priorPending!=='variant';
 const contextVariant=variantText!=='none'?variantText:canReuseVariant?
  (context.variant&&context.variant!=='none'?context.variant:assistantCase(earlier,service)):'none';
 const inferred=service==='birth'&&/شهاده ميلاد|birth certificate/u.test(text)?'first':'none';
 const variant=contextVariant==='none'&&sameTopic&&priorPending!=='variant'&&semantic.variant&&semantic.variant!=='none'?
  semantic.variant:contextVariant==='none'?inferred:contextVariant;
 const fields=requestedFields(text);
 const followUp=!explicitService&&variantText==='none';
 if(!fields.length&&sameTopic&&(followUp&&explicitScope||priorPending==='variant'&&variantText!=='none')&&Array.isArray(context.fields))
  fields.push(...context.fields);
 if(!fields.length&&semantic.intent==='fee')fields.push('fee');
 if(!fields.length&&semantic.intent==='duration')fields.push('duration');
 if(!fields.length&&semantic.intent==='requirements')fields.push('documents');
 const ordinary=fields[0]==='fee'?'fee':fields[0]==='duration'?'duration':fields[0]==='documents'?'requirements':variant==='lost'?'lost':'procedure';
 const sameTravel=context.intent==='readiness'&&service==='travel'&&/اهم|next|priority/u.test(text);
 const intent=permissionIntent||(sameTravel?'readiness':null)||
  (['wallet','expiry','reminders','plans','readiness','analysis','family_private'].includes(semantic.intent)?semantic.intent:ordinary);
 const targetText=text.match(/(?:السفر الي |سفر الي |سافر الي |travel to |trip to )([\p{Letter}]+(?: [\p{Letter}]+)?)/u)?.[1];
 const target=service==='travel'&&targetText?targetText==='الاردن'?'الأردن':targetText:semantic.target||((followUp||service===previousService)?context.target:'')||'';
 const route={intent,service,variant,category:semantic.category||'none',query:semantic.query||'',target,
  planDate:semantic.planDate||'',...(scope?{jurisdiction:scope}:{}),fields};
 const index=assistantIndexes.get(knowledge)||indexedRecords(knowledge);
 assistantIndexes.set(knowledge,index);
 const recovery=recoveryMatch(text)||(variant==='correction'&&/جواز/u.test(text)&&/هوي/u.test(text)?'EXC-005':null)||(service==='none'&&/ما معي الاصل|بدون الاصل|no originals/u.test(text)?'EXC-003':null)||(!explicitService&&followUp&&context.record?.startsWith('EXC-')?context.record:null);
 const hint=canReuseVariant&&(followUp||variantText===variant&&variant===context.variant&&service===previousService)?context.record:null;
 const ranked=assistantRank(index,text,service,variant,scope,recovery||hint);
 let record=index.find(({r})=>r.id===recovery)?.r;
 const compatible=ranked.filter(({r,score})=>score>=10&&
  (service==='none'?score>=12:r.base===service||r.id===hint)&&
  (variant==='none'||recordVariant(r)===variant||service==='license'&&r.id==='VEH-003'&&variant==='damaged')
 );
 if(!record&&hint&&!compatible.some(({r})=>r.id!==hint&&r.jurisdiction===scope&&r.base===service&&recordVariant(r)===variant)&&compatible.some(({r})=>r.id===hint)&&!(hint==='PASS-003'&&scope==='abroad')&&!(hint==='PASS-005'&&scope&&scope!=='abroad'))
  record=index.find(({r})=>r.id===hint)?.r;
 if(!record&&compatible.length&&compatible[0].score>(compatible[1]?.score??0))record=compatible[0].r;
 if(variant==='renew'&&service==='identity'&&!/بالي|قديم|worn/u.test(text)&&slot!=='renew'&&!hint)record=null;
 if(service==='passport'&&scope==='abroad'&&variant==='lost')record=index.find(({r})=>r.id==='PASS-005')?.r;
 if(record){route.record=record.id;route.service=record.base;route.variant=recordVariant(record)||variant;}
 const local=['wallet','expiry','reminders','plans','readiness','family_private','analysis'].includes(intent);
 const independent=!recovery&&separateRequests(text);
 if(independent&&!local){
  // Do not carry a guess into the next turn when the user still has to pick a case.
  delete route.record;
  route.service='none';
  route.variant='none';
  record=null;
 }
 const needsVariant=!record&&['identity','passport'].includes(service);
 const askScope=Boolean(record&&!assistantScopes.includes(scope)&&record.group!=='recovery'&&record.id!=='LAND-003');
 const pending=local?null:independent||priorPending==='ambiguous'&&!explicitService?'ambiguous':
  needsVariant?'variant':askScope?'jurisdiction':!record?'service':null;
 if(pending)route.pending=pending;
 if(pending==='variant')route.variant='none';
 const scopeNames=scopeLabels[scope];
 const repeated=Boolean(pending&&pending===priorPending&&sameTopic);
 if(repeated)route.pendingRetried=true;
 const pause=repeated&&context.pendingRetried===true&&!(pending==='variant'&&explicitScope&&scopeNames);
 const prompts={
  ambiguous:repeated?t('اختار الوثيقة اللي تحب نبدأ فيها من الخيارات.','Pick the document you would like to start with.'):
   t('ذكرت أكثر من معاملة. بأي واحدة نبدأ؟','You mentioned more than one service. Which should we start with?'),
  variant:repeated&&explicitScope&&scopeNames?
   t('تمام، التقديم في '+scopeNames[0]+'. اختار الحالة المناسبة من الخيارات.','Got it, you will apply in '+scopeNames[1]+'. Choose the option that fits your case.'):
   repeated?t('حدد نوع المعاملة من الخيارات حتى أعطيك معلومات مناسبة لحالتك.','Choose a transaction type so I can tailor the information to your case.'):
    service==='identity'?
     t('هل الهوية قديمة أو تالفة، أم مفقودة، أم تريد تعديل بياناتها أو إصدارها لأول مرة؟','Is the card worn, damaged, or lost? Do you want to correct the details or apply for your first card?'):
     t('هل تريد إصدار جواز لأول مرة، تجديده، استبدال جواز مفقود أو تالف، أم تعديل بياناته؟','Is this a first passport, renewal, lost or damaged replacement, or correction?'),
  jurisdiction:repeated?
   t('اختار مكان التقديم من الخيارات حتى أقدر أراجع المعلومات الخاصة بمنطقتك.','Choose where you will apply so I can check information for that jurisdiction.'):
   t('وين رح تقدّم المعاملة: بالضفة الغربية، بقطاع غزة، أو عبر بعثة فلسطينية بالخارج؟','Where will you apply: the West Bank, Gaza, or through a Palestinian mission abroad?'),
  service:repeated?t('اكتب اسم الوثيقة أو اختار واحدة من الخيارات.','Type the document name or pick an option.'):
   t('أي وثيقة أو معاملة بتقصد؟','Which document or service do you mean?')
 };
 const choiceType=pending==='variant'?service:pending==='ambiguous'?'service':pending;
 const clarificationOptions=(clarificationChoices[choiceType]||[]).map(([ar,en])=>({label:t(ar,en),message:t(ar,en)}));
 const isShortReply=text.split(' ').length<=5;
 const deterministicClarification=Boolean(slot!=='none'&&activeService||shortScope(text)&&context.record||priorPending&&(
  isShortReply||slot!=='none'||(priorPending==='jurisdiction'&&explicitScope)||selectingService&&explicitService));
 const clarification=pause?t('ما رح أخمّن تفاصيل المعاملة. الخيارات بتضل متاحة لما تكون جاهز تكمل.',
  'I’ll leave the transaction details open. The options are available whenever you’re ready to continue.'):prompts[pending]||'';
 return {route,record,clarification,askScope,clarificationOptions,deterministicClarification,
  candidates:ranked.slice(0,5).filter(x=>x.score>=7).map(({r})=>r.id)};
}

function officialAssistantUrl(value){
 try{
  const url=new URL(value);
  return url.protocol==='https:'&&!url.username&&!url.password&&
   (url.hostname.endsWith('.gov.ps')||url.hostname.endsWith('.pna.ps'));
 }catch{return false;}
}
export function validateAssistantKnowledge(knowledge){
 const ids=new Set();
 const bilingual=value=>Array.isArray(value)&&value.length===2&&value.every(text=>typeof text==='string'&&text.trim());
 for(const r of knowledge.readiness.catalog){
  if(!/^[A-Z]+-\d{3}$/.test(r.id)||ids.has(r.id)||!bilingual(r.title)||!bilingual(r.description)||
   !Array.isArray(r.aliases)||!r.aliases.every(x=>typeof x==='string')||![...assistantScopes,'unknown'].includes(r.jurisdiction)||
   !r.source||!officialAssistantUrl(r.source.url)||!/^\d{4}-\d{2}-\d{2}$/.test(r.source.checkedAt))throw Error('Invalid catalog record '+r.id);
  ids.add(r.id);
  const legalIds=new Set();
  for(const claim of r.generalLegal||[]){
   if(!/^legal_[a-z0-9_]+$/.test(claim.id)||legalIds.has(claim.id)||!bilingual(claim.label)||
    claim.scope!=='general_legal'||claim.status!=='verified'||!officialAssistantUrl(claim.source?.url)||
    !bilingual(claim.source.title)||!bilingual(claim.source.authority)||
    !/^\d{4}-\d{2}-\d{2}$/.test(claim.source.checkedAt)||
    typeof claim.source.article!=='string'||!claim.source.article.trim()||
    !Array.isArray(claim.topics)||!claim.topics.length||claim.topics.some(field=>!Object.hasOwn(assistantFields,field))||
    claim.appliesTo?.some(scope=>!assistantScopes.includes(scope)))throw Error('Invalid legal evidence '+r.id);
   legalIds.add(claim.id);
  }
  for(const [field,x] of Object.entries(r.fields)){
   if(!['verified','conflicting','partially_verified','unverified','unavailable'].includes(x.status)||
    x.status==='verified'&&(x.value===null||!officialAssistantUrl(x.source)))throw Error('Invalid catalog field '+r.id+' '+field);
   if(x.status!=='verified')continue;
   if(field==='fee'&&(!Number.isFinite(x.value.amount)||x.value.amount<0||!['JOD','ILS','USD'].includes(x.value.currency)||x.value.scope!==r.jurisdiction))
    throw Error('Invalid scoped fee '+r.id);
   if(field==='documents'&&(!Array.isArray(x.value)||x.value.some(d=>!d.id||!bilingual(d.label))))throw Error('Invalid required document '+r.id);
  }
 }
 if(ids.size!==knowledge.readiness.researchRecords)throw Error('Catalog count mismatch');
}
function sourceAuthority(url){
 const host=new URL(url).hostname;
 if(/(?:^|\.)pla\.(?:pna|gov)\.ps$/.test(host))return assistantAuthorities.land;
 if(/(?:^|\.)(?:moi|moidev)\.(?:pna|gov)\.ps$/.test(host))return assistantAuthorities.interior;
 if(/(?:^|\.)mofa\.(?:pna|gov)\.ps$/.test(host))return assistantAuthorities.foreign;
 if(/(?:^|\.)mot\.(?:pna|gov)\.ps$/.test(host))return ['وزارة النقل والمواصلات الفلسطينية','Palestinian Ministry of Transport'];
 if(/(?:^|\.)police\.(?:pna|gov)\.ps$/.test(host))return ['الشرطة الفلسطينية','Palestinian Police'];
 if(host==='eportal.gov.ps')return assistantAuthorities.portal;
 return [host,host];
}
const recoverySteps={
 'EXC-001':[
 ['احصر الوثائق المفقودة والنسخ المتوفرة معك.','List the missing documents and the copies you still have.'],
 ['ابدأ بالوثيقة اللي تحتاجها لأقرب معاملة، واسأل جهتها المصدرة عن البدائل إذا كانت وثيقة ثانية مفقودة.','Start with the document needed for your nearest transaction. Ask its issuing authority about alternatives if another document is missing.'],
 ['احفظ خطة استعادة لتراجع كل وثيقة بحسب مكان تقديمها والجهة المصدرة.','Save a recovery plan to check each document by jurisdiction and issuing authority.']
 ],
 'EXC-002':[
 ['احتفظ بأي نسخة بقيت معك ورتّب الوثائق حسب الأولوية.','Keep any remaining copies and prioritize the documents you need.'],
 ['اسأل كل جهة مصدرة عن الإجراء المتاح في مكان تقديمك.','Ask each issuing authority about options where you can apply.']
 ],
 'EXC-005':[
 ['حدّد الحقل المختلف بدون مشاركة رقم الهوية أو صورة الوثيقة هنا.','Identify the differing field without sharing an ID number or a document image here.'],
 ['تواصل مع الجهتين المصدرتين لمعرفة مسار التصحيح.','Ask the issuing authorities which correction procedure applies.']
 ]
};
export function composeRetrieved({route,record,clarification,askScope,clarificationOptions=[]},lang){
 const t=(ar,en)=>lang==='ar'?ar:en;
 const pick=value=>Array.isArray(value)?t(...value):String(value??'');
 const blocks=[], sources=[], evidence=[];
 const add=(text,type='text',claim)=>{if(text)blocks.push({type,text,...(claim?{claim}:{})});};
 const finish=extra=>({route,blocks,sources,requiredCategories:[],evidence,
  ...(clarificationOptions.length?{clarificationOptions}:{}),...extra});
 if(['readiness','wallet','expiry','reminders','plans'].includes(route.intent))return finish();
 if(route.intent==='family_private'){add(t('سجلات العائلة محجوبة عن المساعد. بقدر أساعدك بالإجراءات العامة.','Family records are unavailable to the assistant. I can explain public procedures.'));return finish();}
 if(route.intent==='analysis'){add(t('فحص الصور وملفات PDF غير متصل. تقدر تراجع التفاصيل اللي سجّلتها بالمحفظة.','Image and PDF analysis is unavailable. You can review recorded details in the wallet.'));return finish();}
 if(clarification&&!askScope){add(clarification);return finish();}
 if(!record)return finish();
 const title=pick(record.title);
 const scope=scopeLabels[route.jurisdiction]?pick(scopeLabels[route.jurisdiction]):'';
 const sameScope=assistantScopes.includes(route.jurisdiction)&&record.jurisdiction===route.jurisdiction;
 const verified=field=>{
  const item=record.fields[field];
  if(item?.status!=='verified'||!officialAssistantUrl(item.source))return null;
  if(!sameScope&&!(field==='authority'&&record.jurisdiction==='unknown'))return null;
  return item;
 };
 const cite=(url,field,item)=>{
  if(!officialAssistantUrl(url))return;
  const verifiedAt=url===record.source.url?record.source.checkedAt:
   typeof item?.checkedAt==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(item.checkedAt)?item.checkedAt:null;
  const existing=sources.find(s=>s.url===url);
  if(existing){
   if(field&&!existing.fields.includes(field))existing.fields.push(field);
   if(existing.verifiedAt!==verifiedAt)existing.verifiedAt=null;
   return;
  }
  const authority=pick(sourceAuthority(url));
  sources.push({url,title:authority+' · '+title,authority,verifiedAt,fields:field?[field]:[]});
 };
 const topics=route.fields.length?route.fields:null;
 const legal=(record.generalLegal||[]).filter(claim=>
  (!claim.appliesTo||claim.appliesTo.includes(route.jurisdiction))&&
  (topics?topics.some(field=>claim.topics.includes(field)):claim.topics.some(field=>field!=='duration')));
 if(legal.length){
  add(t('ماذا ينص القانون؟','What the law provides'),'heading','legal_heading');
  for(const claim of legal){
   const {source}=claim;
   const article=source.article;
   const articleLabel=t('المادة '+article,'Article '+article);
   let citation=sources.find(s=>s.url===source.url);
   if(!citation){
    citation={url:source.url,title:pick(source.title),authority:pick(source.authority),
     verifiedAt:source.checkedAt,fields:[],articles:[]};
    sources.push(citation);
   }
   citation.fields.push(claim.id);
   if(!citation.articles.includes(article))citation.articles.push(article);
   const line=pick(claim.label);
   evidence.push({id:claim.id,scope:'general_legal',label:articleLabel,lines:[line]});
   add(line,'bullet',claim.id);
  }
  for(const citation of sources)if(citation.articles){
   citation.title+=' · '+t('المادة','Art.')+' '+citation.articles.join('، ');
  }
  add(t('هذه الأحكام لا تؤكد توفر الخدمة أو الرسوم أو طريقة التقديم في مكانك اليوم.',
   'These provisions do not confirm current service availability, fees, or how to file locally.'),'warning');
 }
 if(askScope){add(clarification);return finish();}
 const fields=route.fields.length?route.fields:record.group==='recovery'?[]:['authority','location','documents','steps'];
 const missing=[];
 for(const field of fields){
  const item=verified(field);
  if(!item){
   missing.push({field,conflict:record.fields[field]?.status==='conflicting'&&sameScope});
   continue;
  }
  cite(item.source,field,item);
  const label=pick(assistantFields[field]);
  const fee=item.value;
  const lines=field==='documents'?item.value.map(d=>pick(d.label)+(d.when?t(' (بحسب الحالة)',' (if applicable)'):'')):
   field==='fee'?[String(fee.amount)+' '+(fee.currency==='JOD'?t('دينار أردني','JOD'):fee.currency)]:
   [pick(item.value)];
  evidence.push({id:field,scope:'procedure',label,lines});
  if(field==='documents'||field==='steps'){
   add(label,'heading',field);lines.forEach(line=>add(line,field==='steps'?'step':'bullet',field));
  }else add(label+' · '+lines[0],field==='fee'?'fee':'text',field);
 }
 if(evidence.some(claim=>claim.scope==='procedure')&&sameScope&&scope)add(t('نطاق المعلومات الموثقة: '+scope+'.','Verified information applies to '+scope+'.'));
 if(missing.length){
  const unknown=missing.filter(x=>!x.conflict).map(x=>pick(assistantFields[x.field]));
  const conflicting=missing.filter(x=>x.conflict).map(x=>pick(assistantFields[x.field]));
  if(unknown.length)add(t('المعلومة غير مؤكدة'+(scope?' ضمن نطاق '+scope:'')+': '+unknown.join('، ')+'.','Unconfirmed'+(scope?' for '+scope:'')+': '+unknown.join(', ')+'.'),'warning');
  if(conflicting.length)add(t('المراجع تختلف حول '+conflicting.join('، ')+'. أكّدها مع الجهة المختصة.','Sources conflict on '+conflicting.join(', ')+'. Confirm with the responsible authority.'),'warning');
  add(t('راجع الجهة المختصة قبل الاعتماد على أي متطلب أو رسوم.','Check with the responsible authority before relying on a requirement or fee.'));
 }
 const guide=recoverySteps[record.id];
 if(record.group==='recovery'){
  add(t('خطوات تحضير مقترحة حسب وضعك','Suggested preparation steps for your situation'),'heading');
  for(const step of guide||[
   ['احصر ما بقي من الوثائق الأصلية والنسخ.','List the original documents and copies you still have.'],
   ['اسأل الجهة المصدرة عن الخيارات المتاحة لمعاملتك.','Ask the issuing authority about options for your case.']
  ])add(pick(step),'step');
 }
 if(record.id==='CIV-002'&&sameScope&&fields.includes('documents'))
  add(t('إذا فقدت النسخة المطلوبة، اسأل المديرية عن البديل المقبول.','If you lost the required copy, ask the office what alternative it accepts.'));
 if(record.id==='ID-002'&&route.intent==='lost'&&!legal.length)
  add(t('جهّز أي نسخة بقيت معك واسأل الأحوال المدنية في مكان تقديمك عما يمكن تقديمه عند فقدان الأصل.','Gather any remaining copy and ask Civil Affairs where you will apply what it accepts when the original is lost.'));
 // Cite every displayed claim, including optional card fields, and merge fields
 // that share a source so the same link is listed only once.
 const cardField=field=>{
  if(fields.includes(field))return null;
  const item=verified(field);
  if(!item)return null;
  cite(item.source,field,item);
  return field==='fee'?item.value:pick(item.value);
 };
 const serviceCard={title,authority:cardField('authority'),fee:cardField('fee'),
  duration:cardField('duration'),location:cardField('location'),
  record:record.id,jurisdiction:route.jurisdiction,service:record.base,legacy:Boolean(record.legacy)};
 if(!sources.length){
  if(assistantScopes.includes(record.jurisdiction)&&!sameScope||record.id==='ID-002'&&['west_bank','abroad'].includes(route.jurisdiction)){
   sources.push({url:'https://eportal.gov.ps/',title:pick(assistantAuthorities.portal),authority:pick(assistantAuthorities.portal),
    verifiedAt:null,fields:[]});
  }else cite(record.source.url);
 }
 const next=record.group==='recovery'?[
  {label:t('شو أعمل إذا ما معي نسخة؟','What if I have no copy?'),message:t('شو البدائل إذا ما معي الأصل؟','What alternatives are available without the original?')},
  {label:t('كيف أرتّب الأولويات؟','How should I prioritize?'),message:t('كيف أرتب أولويات استعادة وثائقي؟','How should I prioritize recovering my documents?')}
 ]:[
  {field:'documents',label:t('شو الأوراق المطلوبة؟','What documents are required?')},
  {field:'fee',label:t('كم الرسوم؟','What is the fee?')},
  {field:'location',label:t('وين أقدّم الطلب؟','Where do I apply?')}
 ].filter(x=>!fields.includes(x.field)).slice(0,2).map(({label})=>({label,message:label}));
 return finish({next,serviceCard});
}
