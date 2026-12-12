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
const assistantScopes=['gaza','west_bank','east_jerusalem','abroad'];
const scopeLabels={gaza:['قطاع غزة','Gaza'],west_bank:['الضفة الغربية','the West Bank'],
 east_jerusalem:['القدس الشرقية','East Jerusalem'],abroad:['خارج فلسطين','abroad']};
const assistantFields={
 documents:['الوثائق المطلوبة','Required documents'],steps:['خطوات التقديم','Application steps'],
 fee:['الرسوم','Fee'],duration:['مدة الإنجاز','Processing time'],location:['مكان التقديم','Application location'],
 online:['التقديم الإلكتروني','Online application'],eligibility:['الأهلية','Eligibility'],
 alternatives:['البدائل المقبولة','Accepted alternatives'],authority:['الجهة المختصة','Responsible authority'],
 application:['طريقة التقديم','Application method'],contact:['التواصل الرسمي','Official contact']
};
const assistantAuthorities={
 interior:['وزارة الداخلية الفلسطينية','Palestinian Ministry of Interior'],
 land:['سلطة الأراضي الفلسطينية','Palestinian Land Authority'],
 portal:['بوابة الخدمات الحكومية الفلسطينية','Palestinian government services portal'],
 foreign:['وزارة الخارجية الفلسطينية','Palestinian Ministry of Foreign Affairs']
};
const serviceTerms={
 identity:/هويت|هويه|بطاق[هة] شخصي|تيعودات|teudat zehut|national id|identity card|\bmy id\b|\blost id\b/u,
 passport:/جواز|passport/u,birth:/ميلاد|مولود|birth/u,
 family:/سجل عائل|دفتر عائل|family record/u,marriage:/زواج|طلاق|marriage|divorce/u,
 death:/شهاده وفاه|تسجيل وفاه|death certificate/u,
 vehicle:/رخص(?:ه|تي) (?:سياره|مركبه)|ترخيص (?:سياره|مركبه)|vehicle registration/u,
 license:/رخص|driver.?s licen|driving licen/u,property:/كوشان|عقار|ملكيه|سند تسجيل|(?:^| )(?:ال)?ارض(?: |$)|افراز|land deed|property/u,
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
 const index=(r,regional=false)=>({r,regional,aliases:[...r.title,...r.aliases].map(assistantNormalize)});
 return [...[...knowledge.readiness.catalog,...passportCorrection(knowledge)].map(r=>index(r)),
  ...(knowledge.assistantRegional||[]).map(r=>index(r,true))];
}
function assistantJurisdiction(text){
 const scopeNames=[
  ['gaza',/غزه|\bgaza\b/u],['west_bank',/الضفه|\bwest bank\b/u],
  ['east_jerusalem',/القدس الشرقيه|هويه مقدسيه|\beast jerusalem\b/u],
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
 const duration=/مده|(?:كم|قديش)(?: [\p{Letter}]+){0,3} (?:وقت|الوقت|يوم|ايام|ساعه|ساعات)|(?:كم|قديش) (?:بطول|بتطول|بوخذ|بتوخذ|بياخذ|بتاخد|بتاخذ)|processing time|how long/u;
 const fields=[
  ['fee',/رسوم|(?:^| )[وفب]?(?:ال)?رسم(?: |$)|تكلف|بيكلف|بكلف|بتكلف|كم السعر|fee|cost|how much/u],
  ['duration',duration],
  ['documents',/(?:^| )(?:ال)?اوراق(?: |$)|وراق.*(لازم|تلزم)|الوثايق|الوثائق|مستند|شروط|متطلبات|شو (?:بحتاج|باحتاج|بدي اعبي)|what.*documents|requirement|paperwork/u],
  ['location',/(?:^| )(?:وين|اين)(?: |$)|\bwhere\b|location/u],['online',/اونلاين|اون لاين|الكترون|online/u],
  ['steps',/الخطوات|كيف (?:بقدم|اقدم)|شو الاجراءات|\bsteps\b|procedure/u],
  ['alternatives',/بديل|بدائل|بدون الاصل|ما معي الاصل|without.*original|alternativ/u],
  ['authority',/الجهه (?:المسؤوله|المختصه)|responsible authority|which agency/u],
  ['contact',/تواصل|رقم (?:الهاتف|التلفون|الاستفسار)|contact|phone number/u],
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
 if(service==='identity'&&/ضاع|ضاعت|فقد|مفقود|lost/u.test(text)&&
  /بعد.*(?:بدل بال|هويه بال|تجديد الهوي)|after.*(?:worn|renew)/u.test(text))return 'lost_after_worn';
 if(service==='passport'&&/اضطراري|طارئ|emergency/u.test(text))return 'emergency';
 if(['passport','identity'].includes(service)&&/لقاصر|تحت السن|underage|for a minor/u.test(text))return 'minor';
 if(service==='birth'&&/متاخر|بعد الموعد|late registration/u.test(text))return 'late';
 if(service==='license'&&/تحويل|استبدال رخصه اجنبيه|convert.*licen/u.test(text))return 'conversion';
 if(service==='property'){
  if(/ارث|ميراث|inherit/u.test(text))return 'inheritance';
  if(/رهن|mortgage/u.test(text))return 'mortgage';
  if(/افراز|subdivis/u.test(text))return 'subdivision';
  if(/هبه|gift/u.test(text))return 'gift';
  if(/بيع|(?:انقل|نقل) (?:ال)?ملكيه|transfer|sale/u.test(text))return 'transfer';
  if(/تسجيل اول|first registration/u.test(text))return 'first_registration';
  if(/مستخرج|اخراج قيد|extract/u.test(text))return 'extract';
 }
 if(/ضاع|ضياع|ضايع|ضيعت|فقد|فاقد|مفقود|انسرق|سرقوا|lost|missing/u.test(text))return service==='birth'?'duplicate':'lost';
 if(/تالف|تلف|ممزع|ممزق|تمزق|تكسرت|damag/u.test(text))return 'damaged';
 if(/تصحيح|تعديل|صحح|correct|mismatch/u.test(text))return 'correction';
 if(/لاول|اول مره|(?:^| )جديد(?: |$)|first|initial/u.test(text))return 'first';
 if(/جدد|تجديد|منتهي|انته|بالي|renew|expir/u.test(text))return 'renew';
 if(service==='birth'&&/نسخه ثانيه|نسخه بديله|شهاده (?:ميلاد )?ثانيه|duplicate|second copy/u.test(text))return 'duplicate';
 if(service==='birth'&&/(?:تسجيل|اسجل|بسجل|نسجل|register).*(?:ميلاد|مولود|ولاده|birth)/u.test(text))return 'register';
 return 'none';
}
const assistantDocumentTypes={
 palestinian_biometric_passport:/بيومتر|بايومتر|biometric/u,
 jordanian_temporary_passport:/جواز (?:السفر )?اردني.*موقت|temporary jordanian passport/u,
 egyptian_palestinian_travel_document:/وثيقه سفر مصري|egyptian travel document/u,
 israeli_travel_document:/وثيقه مرور اسراي+لي|israeli travel document|laissez passer/u,
 israeli_identity_card:/هويه (?:اسراي+لي|مقدسي)|تيعودات|teudat zehut/u,
 palestinian_identity_card:/هويه فلسطيني|palestinian id/u,
 palestinian_passport:/جواز(?:ي|ك|ه|ها)?(?: (?:السفر|سفر))?(?: (?:الفلسطيني|فلسطيني))? (?:ال)?عادي|(?:ordinary|standard)(?: palestinian)? passport/u,
 israeli_driving_license:/رخصه (?:قياده )?اسراي+لي|israeli driving licen/u,
 foreign_driving_license:/رخصه (?:قياده )?اجنبي|foreign driving licen/u,
 israeli_vehicle_registration:/رخصه مركبه اسراي+لي|israeli vehicle registration/u,
 israeli_land_record:/طابو اسراي+لي|israeli land record/u,
 foreign_birth_certificate:/شهاده ميلاد اجنبي|foreign birth certificate/u,
 palestinian_vehicle_registration:/رخص(?:ه|تي) (?:مركبه|سياره)|ترخيص (?:مركبه|سياره)|vehicle registration/u,
 palestinian_driving_license:/رخص(?:ه|تي) (?:سواقه|قياده)|driving licen[cs]e/u
};
function passportTypeForQuestion(text,focal){
 const ordinary='palestinian_passport';
 const biometric='palestinian_biometric_passport';
 const latest=focal.replace(/^(?:لا )?(?:قصدي|قصدت|اعني|i mean) /u,'')
  .split(/ (?:قصدي|قصدت|اعني|i mean) /u).at(-1);
 const corrections=latest.replace(/(?:^| )(?:مش|مو|ليس|not) (?:ال|a |the )?(?:بيومتري|بايومتري|عادي|biometric|ordinary|standard)(?: passport)?(?= |$)/gu,' ').trim();
 const target=corrections.match(/(?:^| )(?:تحويل|احوله|احول|حول) .{0,35}?(?:الى|ل) (?:الجواز )?(?:ال)?(بيومتري|عادي)/u)?.[1];
 if(target)return target==='بيومتري'?biometric:ordinary;
 if(assistantDocumentTypes[biometric].test(corrections))return biometric;
 if(/^(?:(?:ال)?عادي|ordinary|standard)$/u.test(corrections))return ordinary;
 if(assistantDocumentTypes[ordinary].test(corrections)){
  const describesHeld=/^(?:انا )?(?:معي|عندي|عندي جواز|جوازي) .*(?:ال)?عادي/u.test(text)&&
   /(?:اجدد|تجديد|منتهي|انته)/u.test(text)&&!/(?:تجديد|اجدد) جواز(?:ي)? (?:ال)?عادي/u.test(text);
  if(!describesHeld)return ordinary;
 }
 return null;
}
const assistantHostCountries={jordan:/الاردن|\bjordan\b/u,egypt:/مصر|\begypt\b/u,germany:/المانيا|\bgermany\b/u,
 uk:/بريطانيا|المملكه المتحده|\bunited kingdom\b|\buk\b/u,usa:/امريكا|الولايات المتحده|\bunited states\b|\busa\b/u,
 canada:/كندا|\bcanada\b/u,turkey:/تركيا|\bturkey\b/u,uae:/الامارات|\buae\b/u,saudi_arabia:/السعوديه|saudi arabia/u,
 malaysia:/ماليزيا|\bmalaysia\b/u,france:/فرنسا|\bfrance\b/u};
const assistantDestinations={jordan:'الأردن',egypt:'مصر',turkey:'تركيا'};
const assistantLocalities={salfit:/سلفيت|\bsalfit\b/u,ramallah:/رام الله|\bramallah\b/u,nablus:/نابلس|\bnablus\b/u,
 hebron:/الخليل|\bhebron\b/u,jenin:/جنين|\bjenin\b/u,bethlehem:/بيت لحم|\bbethlehem\b/u};
const recoveryMatch=text=>[
 ['EXC-001',/(كل|جميع|عده) (اوراق|وراق|وثايق|وثائق)|multiple.*documents|all.*(?:documents|papers)|وثايق.*مفقوده/u],
 ['EXC-002',/(تلف|انحرق|تدمر).*(نزوح|حرب)|destroyed.*(?:war|displacement)/u],
 ['EXC-005',/اختلاف.*(?:الاسم|اسمي|البيانات|الوثايق|الوثائق|تاريخ)|conflict.*(?:name|documents)|mismatch.*(?:name|documents)/u]
].find(([,pattern])=>pattern.test(text))?.[0];
function assistantRank(index,text,service,variant,scope,hint){
 const words=assistantWords(text);
 return index.map(({r,aliases,regional})=>{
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
  if(variant!=='none'&&v&&v!==variant&&!(r.id==='VEH-003'&&variant==='damaged'))score-=9;
  return {r,score,regional};
 }).sort((a,b)=>b.score-a.score);
}
function separateRequests(text){
 const topics=Object.entries(serviceTerms).filter(([id,pattern])=>id!=='travel'&&pattern.test(text));
 if(topics.length<2)return false;
 const clauses=text.split(/ (?=(?:و(?:بدي|بدنا|اريد|عايز|حاب|كيف|شو|وين|قديش|كم|كمان|ايضا)|كمان|and (?:also|how|what|where|i (?:need|want))))/u);
 return clauses.length>1&&clauses.every(clause=>topics.some(([,pattern])=>pattern.test(clause)));
}
const clarificationChoices={
 jurisdiction:[['الضفة الغربية','West Bank'],['قطاع غزة','Gaza'],['القدس الشرقية','East Jerusalem'],['خارج فلسطين','Abroad']],
 document_type:[['جواز فلسطيني','Palestinian passport'],['جواز أردني مؤقت','Temporary Jordanian passport'],
  ['وثيقة مرور إسرائيلية','Israeli travel document'],['وثيقة سفر مصرية','Egyptian travel document']],
 identity:[['مفقودة','Lost'],['تالفة','Damaged'],['قديمة','Worn'],['تعديل البيانات','Change details'],['إصدار لأول مرة','First issuance']],
 passport:[['إصدار لأول مرة','First issuance'],['تجديد','Renewal'],['مفقود','Lost'],['تالف','Damaged'],['تعديل البيانات','Change details']],
 service:[['الهوية الشخصية','Identity card'],['جواز السفر','Passport'],['شهادة الميلاد','Birth certificate'],['رخصة القيادة','Driving licence']]
};
function clarificationSlot(text){
 const answer=text.replace(/^(?:(?:قصدي|قصدت|يعني|هي|هو|بالنسبه الي|i mean|it is|it s) )+/u,'');
 if(/^(?:مفقوده?|ضايعه?|ضاعت?|انسرقت?|بدل فاقد|lost|missing)$/u.test(answer))return 'lost';
 if(/^(?:تالفه?|تلفت?|ممزقه?|تمزقت?|مكسوره?|بدل تالف|damaged)$/u.test(answer))return 'damaged';
 if(/^(?:قديمه?|باليه?|منتهيه?|تجديد|worn|expired|renew|renewal)$/u.test(answer))return 'renew';
 if(/^(?:تعديل(?: البيانات| الاسم)?|تصحيح(?: البيانات| الاسم)?|change details|correct details|correction)$/u.test(answer))return 'correction';
 if(/^(?:اول مره|لاول مره|اصدار لاول مره|first(?: issuance)?)$/u.test(answer))return 'first';
 return 'none';
}
function shortScope(text){
 const answer=text.replace(/^(?:(?:قصدي|قصدت|يعني|i mean|in|في) )+/u,'');
 if(/^(?:ب?(?:قطاع )?غزه|gaza)$/u.test(answer))return 'gaza';
 if(/^(?:ب?(?:ال)?ضفه(?: الغربيه)?|(?:the )?west bank)$/u.test(answer))return 'west_bank';
 if(/^(?:ب?القدس(?: الشرقيه)?|east jerusalem)$/u.test(answer))return 'east_jerusalem';
 if(/^(?:خارج فلسطين|برا فلسطين|بالخارج|(?:ال)?سفاره|(?:ال)?بعثه|abroad|outside palestine|embassy)$/u.test(answer))return 'abroad';
 return undefined;
}
const assistantIndexes=new WeakMap();
export function retrieveAssistant(knowledge,{turns,context={},semantic={},lang='ar'}){
 const t=(ar,en)=>lang==='ar'?ar:en;
 const text=assistantNormalize(turns.at(-1));
 const earlier=assistantNormalize(turns.at(-2));
 const focal=text.split(/ (?:بس|لكن|انما|but) /u).at(-1);
 const priorPending=['variant','jurisdiction','document_type','service','ambiguous'].includes(context.pending)?context.pending:null;
 const selectingService=priorPending==='ambiguous'||priorPending==='service';
 const previousService=!selectingService&&context.service&&context.service!=='none'?context.service:undefined;
 const earlierService=!selectingService&&Object.keys(serviceTerms).find(service=>serviceTerms[service].test(earlier));
 const focalService=Object.keys(serviceTerms).find(service=>serviceTerms[service].test(focal));
 const borderQuestion=/بقدر (?:اسافر|اعبر)|بسمحولي|معبر|دخول (?:الاردن|مصر)|تاشيره|فيزا|crossing|border|visa/u.test(text);
 const explicitService=(borderQuestion||priorPending==='document_type'&&context.service==='travel'?'travel':null)||focalService||
  Object.keys(serviceTerms).find(service=>serviceTerms[service].test(text))||(!previousService&&typoService(text));
 const activeService=previousService||earlierService;
 const explicitLocality=Object.keys(assistantLocalities).find(key=>assistantLocalities[key].test(text));
 const localFiling=explicitLocality&&(priorPending==='jurisdiction'||
  /(?:^| )(?:بقدم|اقدم|التقديم|قدم الطلب|apply|filing) (?:ب|في |in |at )?/u.test(text));
 const country=Object.keys(assistantHostCountries).find(key=>assistantHostCountries[key].test(text)&&
  (context.pending==='jurisdiction'||context.jurisdiction==='abroad'||/القنصلي|السفاره|مقيم|عايش|خارج فلسطين|apply in|living in/u.test(text)));
 const explicitScope=shortScope(text)||assistantJurisdiction(text)||(country?'abroad':localFiling?'west_bank':null);
 const sameTopic=!explicitService||!activeService||explicitService===activeService;
 const scope=explicitScope||(sameTopic&&!selectingService?(context.jurisdiction||assistantJurisdiction(earlier)):undefined);
 const permissionIntent=/صور|ملف pdf|ocr|scan.*document/u.test(text)&&/فحص|تحلل|تقرا|scan|analy/u.test(text)?'analysis':
  /(?:اريد|جيب|اعرض|ورجيني|show).*(?:اختي|اخوي|ابني|زوجتي|اختك|sister|brother).*(?:بيانات|رقم)|(?:بيانات|رقم|معلومات).*(?:اختي|اخوي|زوجتي|sister|brother)/u.test(text)?'family_private':
  /تذكير|reminder|notification/u.test(text)?'reminders':
  !borderQuestion&&/جاهز|جاهزي|شو ناقصني|ايش ناقص|ضل علي.*(?:اجهز|تحضير|السفر)|الوثايق الناقص|الوثائق الناقص|what am i missing|readiness|ready.*travel/u.test(text)?'readiness':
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
 const variant=service==='travel'&&borderQuestion?'entry':contextVariant==='none'&&sameTopic&&priorPending!=='variant'&&semantic.variant&&semantic.variant!=='none'?
  semantic.variant:contextVariant==='none'?inferred:contextVariant;
 const fields=requestedFields(text);
 const followUp=!explicitService&&variantText==='none';
 if(!fields.length&&sameTopic&&(followUp&&explicitScope||priorPending==='variant'&&variantText!=='none')&&Array.isArray(context.fields))
  fields.push(...context.fields);
 if(!fields.length&&semantic.intent==='fee')fields.push('fee');
 if(!fields.length&&semantic.intent==='duration')fields.push('duration');
 if(!fields.length&&semantic.intent==='requirements')fields.push('documents');
 if(!fields.length&&Array.isArray(semantic.fields))fields.push(...semantic.fields);
 const ordinary=fields[0]==='fee'?'fee':fields[0]==='duration'?'duration':fields[0]==='documents'?'requirements':variant==='lost'?'lost':'procedure';
 const sameTravel=context.intent==='readiness'&&service==='travel'&&/اهم|next|priority/u.test(text);
 const intent=permissionIntent||(sameTravel?'readiness':null)||
  (['wallet','expiry','reminders','plans','readiness','analysis','family_private'].includes(semantic.intent)?semantic.intent:ordinary);
 const targetText=text.match(/(?:السفر الي |سفر الي |سافر الي |travel to |trip to )([\p{Letter}]+(?: [\p{Letter}]+)?)/u)?.[1];
 const destination=service==='travel'&&Object.keys(assistantDestinations).find(key=>
  assistantHostCountries[key].test(targetText||text.replace(/\bfor\b/g,' ').replace(/(?:^| )لل(?=[\p{Letter}])/gu,' ال')));
 const target=destination?assistantDestinations[destination]:service==='travel'&&targetText?targetText:
  semantic.target||((followUp||service===previousService)?context.target:'')||'';
 const planDate=turns.at(-1).match(/\b\d{4}-\d{2}-\d{2}\b/u)?.[0];
 const currentCase=service==='passport'&&variant==='renew'?
  /غير منتهي|لسه ساري|ساري المفعول|لسات[هو] ساري|still valid|unexpired|not expired/u.test(text)?'valid':
  /(?:الجواز|جوازي|جواز(?: السفر)?)(?: (?:ال)?عادي)? (?:منتهي|انته)|(?:منتهي|انتهى) (?:الصلاحيه|الجواز)|\bexpired\b/u.test(text)?'expired':
  sameTopic&&['valid','expired'].includes(context.regionalCase)?context.regionalCase:'any':null;
 const namedType=(service==='passport'?passportTypeForQuestion(text,focal):null)||
  Object.keys(assistantDocumentTypes).find(key=>assistantDocumentTypes[key].test(text)&&
   (!key.endsWith('_passport')||['passport','travel'].includes(service))&&
   !(service==='passport'&&['palestinian_passport','palestinian_biometric_passport'].includes(key)))||
  (service==='travel'&&/جواز (?:سفر )?فلسطيني|palestinian passport/u.test(text)?'palestinian_passport':null)||
  (service==='license'&&scope==='east_jerusalem'&&/وثيقه اسراي+لي|israeli document/u.test(text)?'israeli_driving_license':null);
 const documentType=namedType||(sameTopic?context.documentType:null)||semantic.documentType;
 const filingDocumentType=documentType||(service==='passport'&&scope==='west_bank'?'palestinian_biometric_passport':null);
 if(!fields.length&&namedType&&sameTopic&&Array.isArray(context.fields))fields.push(...context.fields);
 const locality=explicitLocality||(sameTopic&&(!explicitScope||scope===context.jurisdiction)?context.locality:null);
 const hostCountry=scope==='abroad'?(country||(sameTopic?context.hostCountry:null)):null;
 const route={intent,service,variant,category:semantic.category||'none',query:semantic.query||'',target,
  ...(documentType?{documentType}:{}),...(filingDocumentType?{filingDocumentType}:{}),
  ...(locality?{locality}:{}),...(hostCountry?{hostCountry}:{}),
  ...(currentCase?{regionalCase:currentCase}:{}),
  planDate:planDate&&Number.isFinite(Date.parse(planDate))&&new Date(planDate).toISOString().slice(0,10)===planDate?planDate:'',
  ...(scope?{jurisdiction:scope}:{}),fields};
 const index=assistantIndexes.get(knowledge)||indexedRecords(knowledge);
 assistantIndexes.set(knowledge,index);
 const recovery=recoveryMatch(text)||(variant==='correction'&&/جواز/u.test(text)&&/هوي/u.test(text)?'EXC-005':null)||(service==='none'&&/ما معي الاصل|بدون الاصل|no originals/u.test(text)?'EXC-003':null)||(!explicitService&&followUp&&context.record?.startsWith('EXC-')?context.record:null);
 const hint=canReuseVariant&&(followUp||variantText===variant&&variant===context.variant&&service===previousService)?context.record:null;
 const ranked=assistantRank(index,text,service,variant,scope,recovery||hint);
 let record=index.find(({r})=>r.id===recovery)?.r;
 const compatible=ranked.filter(({r,score,regional})=>score>=10&&
  (!regional||r.jurisdiction===scope)&&
  (!r.documentType||r.documentType===filingDocumentType)&&
  (!r.regionalCase||r.jurisdiction===scope&&[currentCase,'any'].includes(r.regionalCase))&&
  (service==='none'?score>=12:r.base===service||r.id===hint)&&
  (variant==='none'||recordVariant(r)===variant||service==='license'&&r.id==='VEH-003'&&variant==='damaged')
 );
 const regional=compatible.filter(({r})=>r.jurisdiction===scope&&r.variant===variant&&r.base===service);
 if(!record)record=regional.find(({r})=>r.regionalCase&&r.regionalCase===currentCase)?.r||
  regional.find(({r})=>!r.regionalCase||r.regionalCase==='any')?.r;
 if(!record&&hint&&!compatible.some(({r})=>r.id!==hint&&r.jurisdiction===scope&&r.base===service&&recordVariant(r)===variant)&&compatible.some(({r})=>r.id===hint)&&!(hint==='PASS-003'&&scope==='abroad')&&!(hint==='PASS-005'&&scope&&scope!=='abroad'))
  record=index.find(({r})=>r.id===hint)?.r;
 if(!record&&compatible.length&&compatible[0].score>(compatible[1]?.score??0))record=compatible[0].r;
 if(variant==='renew'&&service==='identity'&&!/بالي|قديم|worn/u.test(text)&&slot!=='renew'&&!hint)record=null;
 if(service==='passport'&&scope==='abroad'&&variant==='lost')record=index.find(({r})=>r.id==='PASS-005')?.r;
 if(record){route.record=record.id;route.service=record.base;route.variant=variant==='none'?recordVariant(record)||variant:variant;}
 const local=['wallet','expiry','reminders','plans','readiness','family_private','analysis'].includes(intent);
 const independent=!recovery&&separateRequests(text);
 if(independent&&!local){
  // Do not carry a guess into the next turn when the user still has to pick a case.
  delete route.record;
  route.service='none';
  route.variant='none';
  record=null;
 }
 const needsVariant=!record&&(['identity','passport'].includes(service)&&variant==='none'||
  service==='identity'&&variant==='renew'&&documentType!=='israeli_identity_card');
 const askScope=Boolean(!needsVariant&&!assistantScopes.includes(scope)&&
  (record?record.group!=='recovery'&&record.id!=='LAND-003':service!=='none'&&service!=='other'));
 const needsTravelDocument=Boolean(!askScope&&service==='travel'&&variant==='entry'&&!documentType);
 const pending=local?null:independent||priorPending==='ambiguous'&&!explicitService?'ambiguous':
  needsVariant?'variant':askScope?'jurisdiction':needsTravelDocument?'document_type':!record&&service==='none'?'service':null;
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
     t('هويتك ضايعة، تالفة، قديمة، ولا بدك تعدّل بياناتها؟','Is your card lost, damaged, or worn, or do you need to correct the details?'):
     t('بدك تطلع جواز لأول مرة، تجدّده، تستبدل جواز ضايع أو تالف، ولا تعدّل بياناته؟','Is this a first passport, renewal, lost or damaged replacement, or correction?'),
  jurisdiction:service==='travel'?
   t('من وين رح تسافر؟ معرفة مكان الانطلاق بتساعدنا نراجع شروط الدخول والمسار المناسب لوثيقة سفرك.','Where will you travel from? The departure region helps narrow down the route and entry checks for your travel document.'):
   repeated?
   t('اختار مكان التقديم من الخيارات حتى أقدر أراجع المعلومات الخاصة بمنطقتك.','Choose where you will apply so I can check information for that jurisdiction.'):
   priorPending==='variant'&&service==='identity'&&variant==='lost'?
    t('تمام، معاملتك هي إصدار هوية بدل فاقد. وين بدك تقدّمها؟','Got it. You need to replace a lost ID. Where will you apply?'):
    t('وين رح تقدّم المعاملة: بالضفة الغربية، بقطاع غزة، بالقدس الشرقية، أو خارج فلسطين؟','Where will you apply: the West Bank, Gaza, East Jerusalem, or abroad?'),
  document_type:t('أي نوع وثيقة سفر رح تستخدم؟ الاختيار بيساعدني أتحقق من شروط الدخول المناسبة.','Which type of travel document will you use? This determines which entry rules apply.'),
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
 if(knowledge.readiness.catalog.length!==knowledge.readiness.researchRecords)throw Error('Catalog count mismatch');
 for(const r of [...knowledge.readiness.catalog,...(knowledge.assistantRegional||[])]){
  if(!/^[A-Z]+-\d{3}$/.test(r.id)||ids.has(r.id)||!bilingual(r.title)||!bilingual(r.description)||
   !Array.isArray(r.aliases)||!r.aliases.every(x=>typeof x==='string')||![...assistantScopes,'unknown'].includes(r.jurisdiction)||
   !r.source||!officialAssistantUrl(r.source.url)||!/^\d{4}-\d{2}-\d{2}$/.test(r.source.checkedAt))throw Error('Invalid catalog record '+r.id);
  if(r.regionalCase&&!['valid','expired','any'].includes(r.regionalCase))throw Error('Invalid regional case '+r.id);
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
   if(x.references?.some(url=>!officialAssistantUrl(url)))throw Error('Invalid official reference '+r.id);
  }
 }
}
function sourceAuthority(url){
 const host=new URL(url).hostname;
 if(/(?:^|\.)pla\.(?:pna|gov)\.ps$/.test(host))return assistantAuthorities.land;
 if(/(?:^|\.)(?:moi|moidev)\.(?:pna|gov)\.ps$/.test(host))return assistantAuthorities.interior;
 if(/(?:^|\.)mofa\.(?:pna|gov)\.ps$/.test(host))return assistantAuthorities.foreign;
 if(/(?:^|\.)mot\.(?:pna|gov)\.ps$/.test(host))return ['وزارة النقل والمواصلات الفلسطينية','Palestinian Ministry of Transport'];
 if(/(?:^|\.)police\.(?:pna|gov)\.ps$/.test(host))return ['الشرطة الفلسطينية','Palestinian Police'];
 if(host==='palestinecabinet.gov.ps'||host==='www.palestinecabinet.gov.ps')return ['الأمانة العامة لمجلس الوزراء الفلسطيني','Palestinian Cabinet Secretariat'];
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
export function composeRetrieved({route,record,clarification,askScope,clarificationOptions=[]},lang,{hybrid=false}={}){
 const t=(ar,en)=>lang==='ar'?ar:en;
 const pick=value=>Array.isArray(value)?t(...value):String(value??'');
 const blocks=[], sources=[], evidence=[], gaps=[];
 const add=(text,type='text',claim)=>{if(text)blocks.push({type,text,...(claim?{claim}:{})});};
 const finish=extra=>({route,blocks,sources,requiredCategories:[],evidence,gaps,
  ...(clarificationOptions.length?{clarificationOptions}:{}),...extra});
 if(['readiness','wallet','expiry','reminders','plans'].includes(route.intent))return finish();
 if(route.intent==='family_private'){add(t('سجلات العائلة محجوبة عن المساعد. بقدر أساعدك بالإجراءات العامة.','Family records are unavailable to the assistant. I can explain public procedures.'));return finish();}
 if(route.intent==='analysis'){add(t('فحص الصور وملفات PDF غير متصل. تقدر تراجع التفاصيل اللي سجّلتها بالمحفظة.','Image and PDF analysis is unavailable. You can review recorded details in the wallet.'));return finish();}
 if(clarification&&!askScope){add(clarification);return finish();}
 if(!record){add(clarification);return finish();}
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
  sources.push({url,title:authority+' · '+title,authority,verifiedAt,fields:field?[field]:[],origin:'catalog'});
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
     verifiedAt:source.checkedAt,fields:[],articles:[],origin:'catalog'};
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
  if(!hybrid)add(t('هذه الأحكام لا تؤكد توفر الخدمة أو الرسوم أو طريقة التقديم في مكانك اليوم.',
   'These provisions do not confirm current service availability, fees, or how to file locally.'),'warning');
 }
 if(askScope){add(clarification);return finish();}
 const fields=route.fields.length?route.fields:record.group==='recovery'?[]:
  hybrid?['authority','contact','location','documents','steps','application']:['authority','location','documents','steps'];
 const missing=[];
 for(const field of fields){
  const item=verified(field);
  if(!item){
   missing.push({field,conflict:record.fields[field]?.status==='conflicting'&&sameScope});
   continue;
  }
  cite(item.source,field,item);
  for(const ref of item.references||[])cite(ref,field,item);
  const label=pick(assistantFields[field]);
  const fee=item.value;
  const lines=field==='documents'?item.value.map(d=>pick(d.label)+(d.when?
   ' ('+(Array.isArray(d.when)?pick(d.when):t('بحسب الحالة','if applicable'))+')':'')):
   field==='fee'?[String(fee.amount)+' '+(fee.currency==='JOD'?t('دينار أردني','JOD'):fee.currency)]:
   field==='steps'?pick(item.value).split(/\n+/u).map(line=>line.trim()).filter(Boolean):[pick(item.value)];
  evidence.push({id:field,scope:field==='authority'&&!sameScope?'general_authority':'procedure',label,lines,checkedAt:item.checkedAt||record.source.checkedAt,
   ...(item.scopeNote?{scopeNote:item.scopeNote}:{}),...(field==='fee'&&!item.scopeNote?{scopeNote:t(
    'القيمة منشورة في المرجع لهذا الإجراء. أكّد تعرفة اليوم مع الجهة المختصة قبل الدفع.',
    'The reference lists this amount for the stated procedure. Confirm the current fee with the authority before paying.')}:{})});
  if(field==='documents'||field==='steps'){
   add(label,'heading',field);lines.forEach(line=>add(line,field==='steps'?'step':'bullet',field));
  }else add(label+' · '+lines[0],field==='fee'?'fee':'text',field);
 }
 if(evidence.some(claim=>claim.scope==='procedure')&&sameScope&&scope)add(t('نطاق المعلومات الموثقة: '+scope+'.','Verified information applies to '+scope+'.'));
 gaps.push(...missing);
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
  if(hybrid)return null;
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
