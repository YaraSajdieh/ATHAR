const statuses=new Set(['verified','partially_verified','unverified','unavailable','conflicting','outdated']);
const jurisdictions=new Set(['west_bank','gaza','east_jerusalem','abroad','other']);
const categories=new Set(['identity','passports','civil_status','property','transportation','recovery_travel','starter_reference']);
const researchServices=new Set(['identity','passport','birth','death','marriage','family','property','license','vehicle','travel','recovery','other']);
const researchVersions=/^ATHAR-\d+\.\d+$/;
const fieldNames={
 authority:'authority',description:'description',eligibility:'eligibility',requirements:'documents',
 steps:'steps',fees:'fee',processing_time:'duration',application_location:'location',
 contact_information:'contact',online_application:'online',exceptional_cases:'exceptions',
 alternative_documents:'alternatives',copies_and_photo_specs:'copies',minor_family_requirements:'minors',
 practical_advice:'advice',common_errors:'errors',faq:'faq'
};
const expected=new Set(Object.values(fieldNames));
const supportedUse=new Set(['gap','qualified','discovery','confirmed']);
const publicAuthorityHosts=new Set([
 'www.gov.il','govextra.gov.il','palembeg.ps','www.palestine-australia.com','eservices.mot.ps','salfeet.plo.ps',
 'www.cspd.gov.jo','moi.gov.jo','www.moi.gov.jo','cs.mfa.gov.eg','www.mfa.gov.tr'
]);
const documentClasses=new Set([
 'palestinian_identity_card','israeli_identity_card','palestinian_passport','palestinian_biometric_passport',
 'jordanian_temporary_passport','egyptian_palestinian_travel_document','israeli_travel_document',
 'palestinian_driving_license','israeli_driving_license','foreign_driving_license','palestinian_vehicle_registration',
 'israeli_vehicle_registration','palestinian_civil_record','foreign_birth_certificate','civil_record_unspecified',
 'land_record','israeli_land_record','multiple_documents','travel_document_unspecified','unknown'
]);
const researchVariants=new Set([
 'first','renew','lost','damaged','lost_after_worn','correction','minor','duplicate','register','late',
 'review','first_registration','extract','transfer','mortgage','subdivision','inheritance','gift','conversion',
 'entry','emergency','ownership','unspecified'
]);

const safeString=(value,max=2200)=>typeof value==='string'?
 value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u202A-\u202E\u2066-\u2069]/gu,'').trim().slice(0,max):null;
const stringList=(items,max=280)=>[...new Set((Array.isArray(items)?items:[]).map(x=>safeString(x,max)).filter(Boolean))];
const date=value=>/^\d{4}-\d\d-\d\d$/.test(value||'')&&Number.isFinite(Date.parse(value))&&
 new Date(value).toISOString().slice(0,10)===value;
const validId=id=>typeof id==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,100}$/.test(id);
const supportedUrl=value=>{
 try{
  const u=new URL(value);
  return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&
   (/(?:^|\.)(gov\.ps|pna\.ps)$/.test(u.hostname)||publicAuthorityHosts.has(u.hostname));
 }catch{return false;}
};
const aliasesFor=(id,aliases)=>stringList([...aliases,...(
 id.startsWith('AUDIT_SAL')?['سلفيت','Salfit']:[]
)]);
const localizedAuditTitles={
 AUDIT_SAL_ID_FIRST:'First Palestinian identity card at the Salfit office',
 AUDIT_SAL_ID_WORN:'Replace a worn Palestinian identity card at the Salfit office',
 AUDIT_SAL_ID_LOST:'Replace a lost Palestinian identity card at the Salfit office',
 AUDIT_SAL_BIO_PASS:'Biometric Palestinian passport at the Salfit office'
};
const scopedReadiness={
 PA_WB_FIRST:'ID-001',PA_WB_LOST:'ID-002',PA_WB_DAMAGED:'ID-003',PA_WB_WORN:'ID-004',PA_WB_DATA_CHANGE:'ID-005',PA_WB_DOB:'CIV-008',
 PA_GZ_FIRST:'ID-001',PA_GZ_LOST:'ID-002',PA_GZ_DAMAGED:'ID-003',PA_GZ_WORN:'ID-004',PA_GZ_DATA_CHANGE:'ID-005',PA_GZ_DOB:'CIV-008',
 PA_ABROAD_FIRST:'ID-001',PA_ABROAD_LOST:'ID-002',PA_ABROAD_DAMAGED:'ID-003',PA_ABROAD_DATA_CHANGE:'ID-005',
 'PASS-GZ-RENEW-01':'PASS-002','PASS-GZ-LOST-01':'PASS-003','PASS-GZ-DAMAGED-01':'PASS-004','PASS-GZ-FIRST-01':'PASS-001',
 'PASS-WB-RENEW-01':'PASS-002','PASS-WB-LOST-01':'PASS-003','PASS-WB-DAMAGED-01':'PASS-004','PASS-WB-FIRST-01':'PASS-001',
 'PASS-ABROAD-RENEW-01':'PASS-002','PASS-ABROAD-FIRST-01':'PASS-001',
 'C-GZ-BIRTH':'CIV-003','C-GZ-BIRTH-LATE':'CIV-003','C-GZ-BIRTH-COPY':'CIV-002',
 'C-GZ-MARRIAGE-DIVORCE':'CIV-007','C-GZ-DEATH':'CIV-004','C-ABROAD-BIRTH':'CIV-003',
 'P-GZ-EXTRACT':'LAND-001','P-WB-REGISTERED':'LAND-001',
 ATHAR05_WB_ISS:'VEH-001',ATHAR05_WB_REN:'VEH-002',ATHAR05_WB_LOSS:'VEH-003',ATHAR05_WB_DAM:'VEH-003',
 ATHAR05_GZ_ISS:'VEH-001',ATHAR05_GZ_REN:'VEH-002',ATHAR05_GZ_LOSS:'VEH-003',ATHAR05_GZ_DAM:'VEH-003',
 ATHAR05_AB_REN:'VEH-002',ATHAR05_AB_LOSS:'VEH-003',ATHAR05_AB_DAM:'VEH-003',
 ATHAR06_WB_LOSS:'ID-002',ATHAR06_GZ_LOSS:'ID-002',ATHAR06_AB_ID:'ID-002',ATHAR06_GZ_DAMAGE:'ID-003',
 ATHAR06_WB_MULTI:'EXC-001',ATHAR06_GZ_MULTI:'EXC-001',ATHAR06_WB_CORRECT:'CIV-008',ATHAR06_GZ_CORRECT:'CIV-008',
 AUDIT_SAL_ID_FIRST:'ID-001',AUDIT_SAL_ID_WORN:'ID-004',AUDIT_SAL_ID_LOST:'ID-002'
};

function documentScope(row){
 const id=row.service_id;
 const raw=row.document_type||'';
 if(row.category==='starter_reference')return ['other','unknown'];
 if(row.category==='identity')return ['identity',id.startsWith('EJ_PIBA')?'israeli_identity_card':'palestinian_identity_card'];
 if(row.category==='passports'){
  if(/JO.TEMP/.test(id))return ['passport','jordanian_temporary_passport'];
  if(id.includes('BIO_PASS')||raw.includes('بيومتر'))return ['passport','palestinian_biometric_passport'];
  if(/EMERGENCY|PASS-EJ/.test(id)||raw.includes('غير محددة'))return ['passport','travel_document_unspecified'];
  return ['passport','palestinian_passport'];
 }
 if(row.category==='transportation'){
  if(/vehicle_registration$/.test(raw))return ['vehicle',raw];
  if(/driving_license$/.test(raw))return ['license',raw];
  return ['license','unknown'];
 }
 if(row.category==='property')return ['property',row.jurisdiction==='east_jerusalem'?'israeli_land_record':'land_record'];
 if(row.category==='civil_status'){
  const service=id.includes('BIRTH')?'birth':id.includes('DEATH')?'death':id.includes('MARRIAGE')?'marriage':'family';
  return [service,row.jurisdiction==='east_jerusalem'?'civil_record_unspecified':'palestinian_civil_record'];
 }
 if(/_(?:JO|EG|TR)$/.test(id))return ['travel',id.endsWith('_TR')?'palestinian_passport':'travel_document_unspecified'];
 if(/EGYDOC$/.test(id))return ['passport','egyptian_palestinian_travel_document'];
 if(/(?:_IL|_LP)$/.test(id))return ['passport','israeli_travel_document'];
 if(/_PASS$/.test(id))return ['passport','palestinian_passport'];
 if(/_FOREIGN_BIRTH$/.test(id))return ['birth','foreign_birth_certificate'];
 if(/_(?:LOSS|DAMAGE|SWITCH|AB_ID)$/.test(id))return ['identity','palestinian_identity_card'];
 if(/_MULTI$/.test(id))return ['recovery','multiple_documents'];
 return ['family','palestinian_civil_record'];
}

function classifyVariant(row,service){
 const id=row.service_id;
 if(service==='travel')return 'entry';
 if(id.startsWith('AUDIT_SAL_BIO_PASS'))return 'unspecified';
 if(/LOST_AFTER_WORN|GZ_SWITCH/.test(id))return 'lost_after_worn';
 if(/DOB|DATA|_CORRECT|_NAME/.test(id))return 'correction';
 if(/LATE|_LATE/.test(id))return 'late';
 if(/FIRST-REG/.test(id))return 'first_registration';
 if(/REGISTERED|EXTRACT/.test(id))return 'extract';
 if(/INHERIT/.test(id))return 'inheritance';
 if(/MORTGAGE/.test(id))return 'mortgage';
 if(/SUBDIVISION/.test(id))return 'subdivision';
 if(/GIFT/.test(id))return 'gift';
 if(/SALE|POA/.test(id))return 'transfer';
 if(/EMERGENCY/.test(id))return 'emergency';
 if(/(?:VTR|_TR|PUBLIC_TR)$/.test(id))return 'ownership';
 if(/_CONV/.test(id))return 'conversion';
 if(/MINORS/.test(id))return 'minor';
 if(/(?:LOST|LOSS|_VLOSS|AB_ID|AB_PASS)/.test(id))return 'lost';
 if(/(?:DAMAGED|_DAM|_VDAM|_DAMAGE)/.test(id))return 'damaged';
 if(/(?:_WORN|RENEW|_REN|_VREN)/.test(id))return 'renew';
 if(/(?:FIRST|_ISS|_VISS)/.test(id))return 'first';
 if(/BIRTH-COPY/.test(id))return 'duplicate';
 if(/BIRTH|DEATH/.test(id))return service==='birth'||service==='death'?'register':'review';
 if(/_Q|CIVIL|MARRIAGE|FAMILY/.test(id))return 'review';
 return 'unspecified';
}

const trimFieldValue=value=>{
 if(typeof value==='string'||value===null)return safeString(value);
 if(typeof value==='number'||typeof value==='boolean')return value;
 if(Array.isArray(value))return value.map(x=>safeString(x,1600)).filter(Boolean).slice(0,25);
 if(typeof value!=='object')return null;
 return Object.fromEntries(Object.entries(value)
  .filter(([key,v])=>/^(?:amount|currency|unit|value|note|min|max|conditions|official_url|available|description)$/.test(key)&&
   ['string','number','boolean'].includes(typeof v))
  .map(([key,v])=>[key,typeof v==='string'?safeString(v,1600):v]));
};

export function compileResearchKnowledge(master,registry,{reviews={},promotions={}}={}){
 if(!Array.isArray(master?.services)||!Array.isArray(registry?.sources)||!date(master.generated_on))
  throw Error('Invalid ATHAR research export');
 if(new Set(registry.sources.map(row=>row.source_id)).size!==registry.sources.length)throw Error('Duplicate input research source');
 const sources=Object.fromEntries(registry.sources.map(row=>[row.source_id,{
  url:row.url,title:safeString(row.title||row.authority,320),authority:safeString(row.authority,240),
  provenance:row.provenance.map(p=>({
   dataset:p.dataset,originalId:safeString(p.original_source_id,120),reportedAccess:safeString(p.reported_access,120)
  })),
  review:reviews[row.source_id]||null,
  contributorReview:row.independent_review?{
   checkedAt:row.independent_review.checked_on,scope:safeString(row.independent_review.scope,320)
  }:null
 }]));
 const records=master.services.map(row=>{
  const [service,documentClass]=documentScope(row);
  const discoveryOnly=row.category==='starter_reference';
  const additions=promotions[row.service_id]||{};
  const fields=Object.fromEntries(Object.entries(row.fields).map(([inputName,field])=>{
   const name=fieldNames[inputName];
   if(!name)throw Error('Unknown research field '+inputName);
   const override=additions[name];
   const sourceIds=[...new Set(field.source_ids)];
   const canQualify=!discoveryOnly&&['verified','partially_verified'].includes(field.status)&&
    field.value!==null&&sourceIds.length>0;
   const use=discoveryOnly?'discovery':override?'confirmed':canQualify?'qualified':'gap';
   return [name,{
    value:override?.value??(use==='qualified'?trimFieldValue(field.value):null),
    status:override?'verified':field.status,reportedStatus:field.reported_status,sourceIds:override?.sourceIds||sourceIds,use,
    ...(override?{checkedAt:override.checkedAt,evidenceBasis:override.evidenceBasis}:{}),
    ...(field.scope_note?{scopeNote:safeString(field.scope_note,300)}:{})
   }];
  }));
  return {
   id:row.service_id,category:row.category,service,variant:classifyVariant(row,service),
   jurisdiction:row.jurisdiction,jurisdictionDetail:safeString(row.jurisdiction_detail,380),
   documentType:safeString(row.document_type,330),documentClass,locality:safeString(row.locality,120),
   title:[safeString(row.name_ar,250),safeString(row.name_en||localizedAuditTitles[row.service_id]||row.name_ar,250)],
   aliases:aliasesFor(row.service_id,row.aliases_ar),readinessId:scopedReadiness[row.service_id]||null,
   relatedIds:[...new Set(row.related_service_ids)],reviewFlags:stringList(row.review_flags,320),
   provenance:{dataset:row.origin.dataset,originalId:row.origin.original_service_id,reportedAt:row.reported_last_verified},
   sourceIds:[...new Set(row.source_ids)],discoveryOnly,fields
  };
 });
 const stats={records:records.length,team:records.filter(r=>!/^(?:starter|audit)$/.test(r.provenance.dataset)).length,
  discoveryOnly:records.filter(r=>r.discoveryOnly).length,supplementary:records.filter(r=>r.provenance.dataset==='audit').length,
  sources:Object.keys(sources).length,confirmedFields:records.reduce((n,r)=>n+Object.values(r.fields).filter(f=>f.use==='confirmed').length,0)};
 const knowledge={version:'ATHAR-1.0',generatedOn:master.generated_on,sources,records,stats};
 validateResearchKnowledge(knowledge);
 return knowledge;
}
function simple(value){
 if(value===null||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value)||typeof value==='string'&&value.length<=2200)return true;
 if(Array.isArray(value))return value.length<=25&&value.every(x=>typeof x==='string'&&x.length<=1600);
 if(value&&typeof value==='object'&&Object.keys(value).sort().join(',')==='ar,en'){
  return [value.ar,value.en].every(text=>typeof text==='string'&&text.trim().length>0&&text.length<=2200||
   Array.isArray(text)&&text.length>0&&text.length<=25&&text.every(line=>typeof line==='string'&&line.trim()&&line.length<=1600));
 }
 return typeof value==='object'&&value!==null&&Object.keys(value).length<=10&&
  Object.entries(value).every(([k,v])=>/^(?:amount|currency|unit|value|note|min|max|conditions|official_url|available|description)$/.test(k)&&
   (typeof v==='string'&&v.length<=1600||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v)));
}
function validFieldValue(name,value){
 if(!simple(value))return false;
 if(name==='fee')return typeof value==='object'&&value!==null&&!Array.isArray(value)&&Number.isFinite(value.amount)&&value.amount>=0&&/^[A-Z]{3}$/.test(value.currency||'');
 return value!==null&&(typeof value!=='object'||Array.isArray(value)||Object.keys(value).sort().join(',')==='ar,en');
}

export function validateResearchKnowledge(k,readinessCatalog){
 if(!researchVersions.test(k?.version||'')||!date(k.generatedOn)||!Array.isArray(k.records)||!k.sources||!k.stats)
  throw Error('Invalid research index header');
 const sourceIds=new Set(Object.keys(k.sources));
 const urls=new Set();
 for(const [id,source] of Object.entries(k.sources)){
  if(!/^SRC_[a-f0-9]{12}$/.test(id)||!supportedUrl(source.url)||!source.title||!source.authority||urls.has(source.url)||
   !Array.isArray(source.provenance)||!source.provenance.length||
   source.provenance.some(p=>!p.dataset||!p.originalId)||
   source.review&&(!date(source.review.checkedAt)||!Number.isInteger(source.review.status)||typeof source.review.contentReviewed!=='boolean'))
   throw Error('Invalid research source '+id);
  urls.add(source.url);
 }
 const linkedIds=new Set((readinessCatalog||[]).map(x=>x.id));
 const ids=new Set();
 let confirmedFields=0;
 const refs=list=>Array.isArray(list)&&list.every(id=>sourceIds.has(id));
 for(const r of k.records){
  if(!validId(r.id)||ids.has(r.id)||!jurisdictions.has(r.jurisdiction)||!categories.has(r.category)||
   !researchServices.has(r.service)||!researchVariants.has(r.variant)||!documentClasses.has(r.documentClass)||
   !Array.isArray(r.title)||r.title.length!==2||!r.title.every(x=>typeof x==='string'&&x.length&&x.length<=250)||
   typeof r.discoveryOnly!=='boolean'||r.discoveryOnly!==(r.category==='starter_reference')||
   r.discoveryOnly&&r.readinessId||!r.discoveryOnly&&!r.documentType||
   r.locality!==null&&typeof r.locality!=='string'||!r.provenance?.dataset||!r.provenance.originalId||
   r.provenance.reportedAt!==null&&!date(r.provenance.reportedAt)||!refs(r.sourceIds)||
   !Array.isArray(r.relatedIds)||!stringList(r.aliases).every(x=>r.aliases.includes(x))||
   r.readinessId&&(!validId(r.readinessId)||readinessCatalog&&!linkedIds.has(r.readinessId)))
   throw Error('Invalid research record '+r.id);
  ids.add(r.id);
  if(Object.keys(r.fields).length!==expected.size)throw Error('Missing research field '+r.id);
  for(const [name,f] of Object.entries(r.fields)){
   if(!expected.has(name)||!statuses.has(f.status)||f.reportedStatus!==null&&!statuses.has(f.reportedStatus)||
    !supportedUse.has(f.use)||!refs(f.sourceIds)||!simple(f.value)||r.discoveryOnly&&f.use!=='discovery'||
    ['gap','discovery'].includes(f.use)&&f.value!==null||
    f.use==='qualified'&&(!f.sourceIds.length||!['verified','partially_verified'].includes(f.status)))
    throw Error('Invalid research field '+r.id+' '+name);
   if(f.use!=='confirmed')continue;
   if(f.status!=='verified'||!validFieldValue(name,f.value)||!f.sourceIds.length||!date(f.checkedAt)||
    !f.evidenceBasis||!f.sourceIds.every(id=>k.sources[id].review?.contentReviewed&&k.sources[id].review.status===200))
    throw Error('Unverified research promotion '+r.id+' '+name);
   confirmedFields++;
  }
 }
 for(const r of k.records){
  if(r.relatedIds.some(id=>!ids.has(id)||id===r.id))throw Error('Invalid research overlap '+r.id);
 }
 if(k.stats.records!==ids.size||k.stats.sources!==sourceIds.size||k.stats.confirmedFields!==confirmedFields||
  k.stats.discoveryOnly!==k.records.filter(r=>r.discoveryOnly).length||
  k.stats.supplementary!==k.records.filter(r=>r.provenance.dataset==='audit').length||
  k.stats.team!==ids.size-k.stats.discoveryOnly-k.stats.supplementary)
  throw Error('Research index counts do not reconcile');
 return k;
}
