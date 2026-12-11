// The research package is searched locally. Metadata eligibility precedes ranking.
const packageScopes=new Set(['west_bank','gaza','abroad','east_jerusalem','other']);
const packagePrivateIntents=new Set(['wallet','expiry','reminders','plans','readiness','family_private','analysis','out_of_scope']);
const packageFields={
 authority:['الجهة المختصة','Responsible authority'],contact:['الاستفسارات الرسمية','Official inquiries'],
 location:['مكان التقديم','Application location'],documents:['الوثائق المطلوبة','Required documents'],
 fee:['الرسوم','Fee'],duration:['مدة الإنجاز','Processing time'],steps:['خطوات التقديم','Application steps'],
 online:['التقديم الإلكتروني','Online application'],eligibility:['الأهلية','Eligibility'],
 application:['طريقة التقديم','Application method'],alternatives:['البدائل المقبولة','Accepted alternatives'],
 exceptions:['الحالات الخاصة','Exceptional circumstances']
};
const packageClasses={
 identity:'palestinian_identity_card',passport:'palestinian_passport',birth:'palestinian_civil_record',
 death:'palestinian_civil_record',family:'palestinian_civil_record',marriage:'palestinian_civil_record',
 property:'land_record',license:'palestinian_driving_license',vehicle:'palestinian_vehicle_registration'
};
const specialPackageDocuments=[
 ['palestinian_biometric_passport',/جواز.*بيومتري|بيومتري.*جواز|biometric passport/u],
 ['israeli_identity_card',/هويه اسراي+ليه|teudat zehut|israeli identity/u],
 ['jordanian_temporary_passport',/جواز اردني موقت|temporary jordanian passport/u],
 ['israeli_travel_document',/وثيقه (?:سفر|مرور) اسراي+ليه|israeli travel document/u],
 ['egyptian_palestinian_travel_document',/وثيقه (?:سفر|مرور) مصريه|egyptian travel document/u],
 ['foreign_birth_certificate',/شهاده ميلاد اجنبيه|foreign birth certificate/u],
 ['israeli_driving_license',/رخصه (?:قياده )?اسراي+ليه|israeli driving licen/u],
 ['foreign_driving_license',/رخصه (?:قياده )?اجنبيه|foreign driving licen/u],
 ['israeli_vehicle_registration',/سجل مركبه اسراي+لي|israeli vehicle registration/u],
 ['israeli_land_record',/طابو اسراي+لي|נסח טאבו|israeli land record/u]
];
const packageStop=new Set('بدي كيف شو بقدر ممكن منك ما او علي للي الي اي هل طلب عندي انا عند هلا قدم فلسطيني فلسطينيه how what the for my your can about and please'.split(' '));
const packageSynonyms=new Map([
 ['هويتي','هويه'],['الهويه','هويه'],['البطاقه','هويه'],['هويته','هويه'],
 ['جوازي','جواز'],['الجواز','جواز'],['passport','جواز'],['passports','جواز'],
 ['اجدد','تجديد'],['بجدد','تجديد'],['renew','تجديد'],['renewal','تجديد'],
 ['الضفه','ضفه'],['بالضفه','ضفه'],['غزه','غزه'],['بغزه','غزه'],
 ['ضاعت','فاقد'],['ضاع','فاقد'],['مفقوده','فاقد'],['مفقود','فاقد'],
 ['فقدتها','فاقد'],['lost','فاقد'],['damaged','تالف'],['تالفة','تالف'],['تالفه','تالف'],
 ['البيومتري','بيومتري'],['biometric','بيومتري'],['رخصتي','رخصه'],
 ['الكوشان','كوشان'],['licence','رخصه'],['license','رخصه']
]);
function packageNormalize(value){
 return String(value??'').normalize('NFKC').toLowerCase().replace(/[\p{Mark}ـ]/gu,'')
  .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
  .replace(/[^\p{Letter}\p{Number}]+/gu,' ').trim();
}
function packageTokens(value){
 return packageNormalize(value).split(' ').map(word=>packageSynonyms.get(word)||word)
  .filter(word=>word.length>=2&&!packageStop.has(word));
}
const packageIndexes=new WeakMap();
function packageIndex(research){
 const old=packageIndexes.get(research);
 if(old)return old;
 const rows=[], frequency=new Map(), localities=new Set(), classes=new Set();
 let total=0;
 for(const record of research.records){
  if(record.discoveryOnly||record.category==='starter_reference')continue;
  const labels=[...record.title,...(record.aliases||[])];
  const tokens=packageTokens([...labels,record.documentType,record.service,record.variant].join(' '));
  const counts=new Map();
  for(const token of tokens)counts.set(token,1+(counts.get(token)||0));
  for(const token of counts.keys())frequency.set(token,1+(frequency.get(token)||0));
  if(record.locality)localities.add(record.locality);
  if(record.documentClass)classes.add(record.documentClass);
  total+=tokens.length;
  const phrases=labels.map(packageTokens).filter(words=>words.length>=2).map(words=>' '+words.join(' ')+' ');
  rows.push({record,counts,phrases,length:tokens.length});
 }
 const value={rows,frequency,average:rows.length?total/rows.length:1,localities:[...localities],classes};
 packageIndexes.set(research,value);
 return value;
}
function packageBM25(row,terms,index){
 let score=0;
 for(const term of terms){
  const amount=row.counts.get(term)||0;
  if(!amount)continue;
  const count=index.frequency.get(term)||0;
  const weight=Math.log(1+(index.rows.length-count+.5)/(count+.5));
  score+=weight*(amount*2.2)/(amount+1.2*(.25+.75*row.length/index.average));
 }
 return score;
}
function packageLocalityKey(value){
 const key=packageNormalize(value);
 return key==='سلفيت'?'salfit':key;
}
function samePackageLocality(a,b){return packageLocalityKey(a)===packageLocalityKey(b);}
function userPackageLocality(route,index,latest){
 const requested=route.locality||'';
 if(requested)return requested;
 return index.localities.find(locality=>{
  const aliases=packageNormalize(locality)==='salfit'?['salfit','سلفيت']:[packageNormalize(locality)];
  return aliases.some(alias=>alias&&(' '+latest+' ').includes(' '+alias+' '));
 });
}
const scopePackageExplanatory=new Set(['authority','contact']);
const localityPackageExplanatory=new Set(['authority','contact','location']);
function packageMatch(record,{service,variant,jurisdiction,className,locality,hostCountry},factMode){
 if(service&&record.service!==service)return false;
 if(jurisdiction&&record.jurisdiction!==jurisdiction)return false;
 if(variant&&record.variant!==variant&&!(locality&&className&&record.locality&&record.variant==='unspecified'))return false;
 if(className&&record.documentClass!==className)return false;
 if(record.locality&&(!locality||!samePackageLocality(record.locality,locality)))return false;
 if(record.hostCountry&&(!hostCountry||packageNormalize(record.hostCountry)!==packageNormalize(hostCountry)))return false;
 if(factMode&&(!jurisdiction||!service||!variant&&!(locality&&className&&record.locality)))return false;
 return true;
}
function safePackageSource(source){
 try{
  const url=new URL(source?.url);
  return url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&
    (url.hostname.endsWith('.gov.ps')||url.hostname.endsWith('.pna.ps')||
     ['salfeet.plo.ps','gov.ps','gov.il','www.gov.il','piba.gov.il'].includes(url.hostname));
 }catch{return false;}
}
function packageDate(value){
 const time=Date.parse(value);
 return /^\d{4}-\d{2}-\d{2}$/.test(value||'')&&Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===value?time:null;
}
function packageSourceDate(source,field){return field.checkedAt||field.verifiedAt||source.review?.checkedAt;}
function currentPackageClaim(field,name,sources,now){
 if(field?.use!=='confirmed'||field.status!=='verified'||!field.value)return false;
 const ageDays=['fee','online','exceptions'].includes(name)?30:scopePackageExplanatory.has(name)?365:150;
 return field.sourceIds?.length&&field.sourceIds.every(id=>{
  const item=sources[id];
  if(!safePackageSource(item)||item.review?.contentReviewed!==true)return false;
  const date=packageDate(packageSourceDate(item,field));
  return date!==null&&date<=now&&now-date<=ageDays*86_400_000;
 });
}
function packageLines(value,lang){
 if(typeof value==='string')return value.trim()?[value.trim()]:[];
 if(Array.isArray(value))return value.flatMap(item=>packageLines(item,lang));
 if(!value||typeof value!=='object')return [];
 if(typeof value[lang]==='string'||Array.isArray(value[lang]))return packageLines(value[lang],lang);
 if(Number.isFinite(value.amount)&&typeof value.currency==='string')return [value.amount+' '+value.currency];
 if(typeof value.phone==='string'&&/^\+?\d[\d\s()-]{1,17}$/.test(value.phone)){
  const context=typeof value.note==='string'?value.note:null;
  return [value.phone+(context?' · '+context:'')];
 }
 if(typeof value.value==='string')return packageLines(value.value,lang);
 return [];
}
function packageMetadata(record){
 return record?{
  id:record.id,title:record.title,service:record.service,variant:record.variant,jurisdiction:record.jurisdiction,
  documentClass:record.documentClass,documentType:record.documentType,locality:record.locality||null,
  hostCountry:record.hostCountry||null,readinessId:record.readinessId||null
 }:null;
}

export function researchAssistantEvidence(research,{route,turns=[],lang='ar',query='',now=Date.now(),readinessCatalog=[]}={}){
 const empty={record:null,evidence:[],sources:[],qualified:[],gaps:[],recordIds:[],readinessId:null};
 if(!Array.isArray(research?.records)||!route||packagePrivateIntents.has(route.intent))return empty;
 const index=packageIndex(research);
 const latest=packageNormalize(turns.at(-1)||query);
 const freeQuery=query||turns.at(-1)||'';
 const terms=new Set(packageTokens(freeQuery));
 const phrase=' '+packageTokens(freeQuery).join(' ')+' ';
 const service=route.service&&route.service!=='none'?route.service:null;
 const variant=route.variant&&!['none','unknown','unspecified'].includes(route.variant)?route.variant:null;
 const jurisdiction=packageScopes.has(route.jurisdiction)?route.jurisdiction:null;
 const explicitClass=route.documentClass||route.document_class||route.documentType||route.document_type;
 const literalClass=index.classes.has(explicitClass)?explicitClass:null;
 const inferredClass=specialPackageDocuments.find(([,pattern])=>pattern.test(packageNormalize(explicitClass||'')+' '+latest))?.[0];
 const className=literalClass||inferredClass||(service?packageClasses[service]:null);
 const locality=userPackageLocality(route,index,latest);
 const hostCountry=route.hostCountry||route.host_country||null;
 const dimensions={service,variant,jurisdiction,className,locality,hostCountry};
 const selected=index.rows.filter(({record})=>packageMatch(record,dimensions,false)).map(row=>({
  record:row.record,score:packageBM25(row,terms,index)+(row.phrases.some(alias=>phrase.includes(alias))?3.5:0)+
   (row.record.locality?5:0)+(row.record.hostCountry?4:0)
 })).sort((a,b)=>b.score-a.score||a.record.id.localeCompare(b.record.id));
 const best=selected[0],runner=selected[1];
 const clear=best&&(service&&variant||className&&locality&&best.record.locality||best.score>=2.8&&best.score-(runner?.score||0)>=.8);
 if(!clear)return empty;
 const record=packageMetadata(best.record);
 if(!jurisdiction||route.pending||!packageMatch(best.record,dimensions,true))return {...empty,record,
  ...(best.score>=3.5&&best.score-(runner?.score||0)>=1.1?{clearMatch:true}:{})};
 // Equivalent variants are kept separate in the sidecar. Never flatten two
 // ranked variants, hosts, localities or document classes into one answer.
 const peers=selected.filter(({record:r})=>r.variant===record.variant&&r.documentClass===record.documentClass&&
  samePackageLocality(r.locality,record.locality)&&packageNormalize(r.hostCountry)===packageNormalize(record.hostCountry));
 const requested=(Array.isArray(route.fields)?route.fields:[]).filter(name=>Object.hasOwn(packageFields,name));
 const primary=requested.length?requested:route.intent==='fee'?['fee']:route.intent==='duration'?['duration']:
  route.intent==='requirements'?['documents']:['authority','contact','location','documents','steps','fee','duration','online'];
 const fields=[...new Set([...primary,'authority','contact'])], countrySpecific=jurisdiction==='abroad'&&Boolean(hostCountry);
 const sources=new Map(), evidence=[], qualified=[], gaps=[];
 const l=lang==='en'?'en':'ar';
 for(const field of fields){
  const matches=peers.flatMap(({record:r})=>{
   const item=r.fields[field];
   if(!item?.value)return [];
   if((!variant||r.variant!==variant)&&!localityPackageExplanatory.has(field))return [];
   if(!scopePackageExplanatory.has(field)&&(locality&&!r.locality||countrySpecific&&!r.hostCountry))return [];
   return [{item,record:r}];
  });
  const confirmed=matches.filter(({item})=>currentPackageClaim(item,field,research.sources,now))
   .map(({item})=>({item,lines:packageLines(item.value,l).filter(line=>line.length<=4000).slice(0,18)}))
   .filter(({lines})=>lines.length);
  const distinct=new Set(confirmed.map(({lines})=>JSON.stringify(lines.map(packageNormalize))));
  if(distinct.size===1){
   const selectedClaim=confirmed[0], referenceIds=[...new Set(confirmed.flatMap(({item})=>item.sourceIds))];
   const checkedAt=confirmed.flatMap(({item})=>item.sourceIds.map(id=>packageSourceDate(research.sources[id],item))).sort()[0];
   const legal=/^Civil Affairs Law Article/i.test(selectedClaim.item.evidenceBasis)&&referenceIds.every(id=>
    new URL(research.sources[id].url).hostname==='mjr.ogb.gov.ps');
   evidence.push({id:field,label:packageFields[field][l==='en'?1:0],scope:legal?'general_legal':'procedure',lines:selectedClaim.lines,
    source:'research_official',sourceIds:referenceIds,jurisdiction,locality:record.locality,checkedAt,
    ...(selectedClaim.item.scopeNote?{scopeNote:selectedClaim.item.scopeNote}:{})});
   for(const id of referenceIds){
    const ref=research.sources[id],date=packageSourceDate(ref,selectedClaim.item);
    if(!sources.has(ref.url))sources.set(ref.url,{id,url:ref.url,title:ref.title,authority:ref.authority,verifiedAt:date,fields:[],scope:legal?'general_legal':jurisdiction,origin:'package'});
    if(!sources.get(ref.url).fields.includes(field))sources.get(ref.url).fields.push(field);
   }
  }else if(primary.includes(field)){
   gaps.push({field,status:distinct.size>1||matches.some(({item})=>item.status==='conflicting')?'conflicting':
    matches.some(({item})=>item.status==='outdated'||item.use==='confirmed')?'outdated':'unavailable',
    ...(distinct.size>1?{verifiedConflict:true}:{})});
  }
  // Qualified entries are a provenance trail. Their text is never an
  // authoritative answer field or a procedure/fee used for readiness.
  for(const {item,record:r} of matches.filter(({item})=>item.use==='qualified').slice(0,2)){
   const reviewed=item.sourceIds.flatMap(id=>{
    const ref=research.sources[id],date=packageDate(ref?.review?.checkedAt);
    return safePackageSource(ref)&&ref.review?.contentReviewed===true&&date!==null&&date<=now&&now-date<=365*86_400_000?
     [{id,url:ref.url,title:ref.title,authority:ref.authority,verifiedAt:ref.review.checkedAt,fields:[field],scope:jurisdiction,origin:'package'}]:[];
   });
   if(!reviewed.length)continue;
   const renderable=localityPackageExplanatory.has(field)&&!confirmed.length;
   const lines=renderable?packageLines(item.value,l).filter(line=>line.length<=650&&!/\p{Nd}/u.test(line)&&
    (l==='ar'?/\p{Script=Arabic}/u.test(line):!/\p{Script=Arabic}/u.test(line))).slice(0,3):[];
   qualified.push({id:field,field,recordId:r.id,status:item.status,sourceIds:reviewed.map(s=>s.id),
    ...(lines.length?{label:packageFields[field][l==='en'?1:0],lines,sources:reviewed,scope:'qualified_guidance'}:{})});
  }
 }
 const readinessId=service&&variant&&variant===record.variant&&record.readinessId&&!record.locality&&!record.hostCountry&&
  !locality&&!hostCountry&&readinessCatalog.some(item=>item.id===record.readinessId&&item.base===service&&
   item.jurisdiction===jurisdiction)?record.readinessId:null;
 return {record,evidence,sources:[...sources.values()],qualified,gaps,recordIds:peers.map(({record:r})=>r.id),readinessId};
}
