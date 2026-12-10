// Calendar-day arithmetic. ISO dates represent a date, never a local timestamp.
export function calendarDays(date,reference){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date||'')||!/^\d{4}-\d{2}-\d{2}$/.test(reference||''))return null;
 const parse=value=>{
  const ms=Date.parse(value+'T00:00:00Z');
  return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===value?ms:NaN;
 };
 const days=(parse(date)-parse(reference))/86400000;
 return Number.isFinite(days)?days:null;
}

export function preparationFacts(input){
 const rows=input.rows.map(row=>{
  const offsets=row.expiryOffsets;
  const validOnDate=offsets.some(days=>days!==null&&days>Math.max(0,input.planDays??0));
  let status='checklist';
  if(row.verification)status='official';
  if(row.document){
   if(offsets.length===0)status='missing';
   else if(validOnDate)status='valid';
   else if(offsets.includes(null))status='date_unknown';
   else if(offsets.every(days=>days<0))status='expired';
   else if(input.planDays!==null&&input.planDays>=0)status='expires_by_plan';
   else status='expires_today';
  }
  return {completed:row.completed,status};
 });
 const done=rows.filter(row=>row.completed).length;
 const total=rows.length;
 return {rows,done,total,remaining:total-done,completion:total?Math.round(100*done/total):0,planDays:input.planDays};
}
