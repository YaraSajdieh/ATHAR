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
 'what which where how much takes need required listed official relevant records'
).split(' '));
const framingAr=new Set((
 'بحسب حسب وفق وفقا للمصدر للمرجع للدليل المصدر المرجع الدليل هنا هاي هذي هذه هذا هي هو '+
 'بيذكر يذكر بيوضح يوضح بيعرض يعرض بيحدد يحدد بيبين يبين ينص يشير عن سؤالك بالنسبة بخصوص '+
 'المعلومة المعلومات المؤكدة الموثقة الرسمية المتوفرة تفاصيل الاجابة الجواب المطلوب المطلوبة المطلوبة منك لك '+
 'الرسوم رسوم التكلفة تكلفة المعاملة الطلب تقديم التقديم الخطوة الخطوات الوثائق وثائق الاوراق اوراق المتطلبات '+
 'الشروط المكان مكان الجهة المختصة المدة مدة الانجاز الوقت الوقتية حسبها هيك كالتالي التالي تشمل بتشمل '+
 'بتحتاج تحتاج يلزمك لازم ابرز اهم موضح المدرجة الواردة المذكورة المسجلة اللي كما في ومن من وهي عن على'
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
 if(typeof value!=='string'||value.length>360||/[\d\p{Nd}<>\[\]@\/\\]/u.test(value))return null;
 const slots=[...value.matchAll(/\{([a-z_]+)\}/g)].map(match=>match[1]);
 if(slots.length!==1)return null;
 const claims=new Map(evidence.map(item=>[item.id,item]));
 if(!slots.every(id=>claims.has(id)))return null;
 const frame=value.replace(/\{[a-z_]+\}/g,' ');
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
 const text=value.trim().replace(/\{([a-z_]+)\}/g,(_,id)=>claims.get(id).lines[0]);
 return {text,fields:slots};
}
