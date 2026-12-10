/*
 * Gemini composes short sentences with named references. Free-form framing can
 * vary, but official claims are inserted only from the final scoped evidence.
 * Keep the accepted framing vocabulary closed so references cannot be negated
 * or assigned invented conditions, time limits, fees, or locations.
 */
const framingEn=new Set((
 'a an and are as at based by can according here is on the these this to you your '+
 'for question asked about in lists says shows gives lists source guide reference verified information '+
 'details answer documents application requirements fee processing time location apply authority '+
 'what which where how much takes need required listed official relevant records law article legislation states also first next following set out under includes'
).split(' '));
const framingAr=new Set((
 'بحسب حسب وفق وفقا للمصدر للمرجع للدليل المصدر المرجع الدليل هنا هاي هذي هذه هذا هي هو '+
 'بيذكر يذكر بيوضح يوضح بيعرض يعرض بيحدد يحدد بيبين يبين ينص يشير عن سؤالك بالنسبة بخصوص '+
 'المعلومة المعلومات المؤكدة الموثقة الرسمية المتوفرة تفاصيل الاجابة الجواب المطلوب المطلوبة المطلوبة منك لك '+
 'الرسوم رسوم التكلفة تكلفة المعاملة الطلب تقديم التقديم الخطوة الخطوات الوثائق وثائق الاوراق اوراق المتطلبات '+
 'الشروط المكان مكان الجهة المختصة المدة مدة الانجاز الوقت الوقتية حسبها هيك كالتالي التالي تشمل بتشمل '+
 'بتحتاج تحتاج يلزمك لازم ابرز اهم موضح المدرجة الواردة المذكورة المسجلة اللي كما في ومن من وهي عن على القانون ينص قانون المادة التشريع بالبداية بداية بعدين كمان كذلك أول أولا يلي التالي توضح'
).split(' '));
const fieldTerms={
 fee:new Set('fee رسوم الرسوم تكلفة التكلفة'.split(' ')),
 duration:new Set('duration time المده المدة مدة الوقت الوقتية الانجاز'.split(' ')),
 location:new Set('location where المكان مكان'.split(' ')),
 authority:new Set('authority الجهه الجهة المختصة'.split(' '))
};
const frameNormal=text=>text.normalize('NFKD').toLowerCase().replace(/\p{Mark}|ـ/gu,'')
 .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').trim();

export function renderGroundedLead(value,evidence,lang){
 if(typeof value!=='string'||value.length>360||/[<>\[\]@\/\\]/u.test(value))return null;
 const slots=[...value.matchAll(/\{([a-z][a-z_0-9]*)\}/g)].map(match=>match[1]);
 if(slots.length!==1)return null;
 const claims=new Map(evidence.map(item=>[item.id,item]));
 if(!slots.every(id=>claims.has(id)))return null;
 const frame=value.replace(/\{[a-z][a-z_0-9]*\}/g,' ');
 if(/[^\p{Letter}\p{Mark}\s،,:.؟?–—-]/u.test(frame))return null;
 const words=frameNormal(frame).split(/[^\p{Letter}]+/u).filter(Boolean);
 const vocabulary=lang==='ar'?framingAr:framingEn;
 if(words.length>26||!words.every(word=>vocabulary.has(word)))return null;
 for(const [field,terms] of Object.entries(fieldTerms)){
  if(field!==slots[0]&&words.some(word=>terms.has(word)))return null;
 }

 // Do not flatten documents or steps: their order, conditions and labels are
 // rendered by the evidence display. Allow checked scalar lines in the lead.
 if(slots.some(id=>claims.get(id).lines.length!==1||['documents','steps','alternatives','eligibility','online'].includes(id)))return null;
 const text=value.trim().replace(/\{([a-z][a-z_0-9]*)\}/g,(_,id)=>claims.get(id).lines[0]);
 return {text,fields:slots};
}

// Render an ordered response program returned by Gemini. Each part either joins
// neutral connective prose to one verified claim, or lays out a verified list.
// Unknowns, conflicting fields and scope prompts never become interpolations.
export function renderGroundedResponse(parts,evidence,lang){
 if(!Array.isArray(parts)||parts.length<1||parts.length>8)return null;
 const claims=new Map(evidence.map(claim=>[claim.id,claim]));
 const used=new Set(),blocks=[];
 const mixed=evidence.some(claim=>claim.scope==='general_legal')&&evidence.some(claim=>claim.scope==='procedure');
 let previousScope;
 for(const part of parts){
  if(!part||typeof part.ref!=='string'||used.has(part.ref))return null;
  const claim=claims.get(part.ref);
  if(!claim||!claim.lines.length)return null;
  if(claim.scope!==previousScope&&(claim.scope==='general_legal'||mixed)){
   const isLaw=claim.scope==='general_legal';
   blocks.push({type:'heading',scope:claim.scope,text:lang==='ar'?
    isLaw?'ماذا ينص القانون؟':'المعلومات الإجرائية الموثقة':
    isLaw?'What the law provides':'Verified procedure details'});
  }
  previousScope=claim.scope;
  if(part.kind==='list'){
   if(!['documents','steps'].includes(part.ref)&&claim.lines.length<2)return null;
   blocks.push({type:'heading',text:claim.label,claim:part.ref},
    ...claim.lines.map(text=>({type:part.ref==='steps'?'step':'bullet',text,claim:part.ref})));
  }else if(part.kind==='paragraph'){
   if(claim.lines.length!==1||['documents','steps'].includes(part.ref))return null;
   const lead=renderGroundedLead(part.text,[claim],lang);
   if(!lead||lead.fields[0]!==part.ref)return null;
   blocks.push({type:'answer',text:lead.text,fields:[part.ref],claim:part.ref});
  }else return null;
  used.add(part.ref);
 }
 return {blocks,used};
}
