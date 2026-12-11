import {calendarDays} from './assistant-facts.js';

export function scopedField(record,field,jurisdiction){
 const scoped=field==='documents'&&record?.scopeRequirements?.[jurisdiction];
 if(scoped?.status==='verified')return scoped.value;
 const source=record?.fields?.[field];
 if(!source||source.status!=='verified')return null;
 return record.jurisdiction===jurisdiction||record.jurisdiction==='unknown'&&field==='authority'?source.value:null;
}

export function evaluateReadiness(plan,documents,today){
 const rows=(plan.requirements||[]).map(requirement=>{
  if(requirement.applicability==='no')return {...requirement,status:'not_applicable',complete:false,document:null};
  const records=plan.walletAllowed&&requirement.category&&requirement.owner!=='supporter'
   ?documents.filter(d=>d.collection===plan.collection&&d.category===requirement.category):[];
  const manual=plan.confirmations?.[requirement.id];
  const dates=records.map(d=>({d,days:calendarDays(d.expiry,today),atDate:calendarDays(d.expiry,plan.date)}));
  const selected=dates.find(x=>x.days>30&&(x.atDate===null||x.atDate>0))||
   dates.find(x=>x.days>=0&&(x.atDate===null||x.atDate>0))||
   dates.find(x=>x.days!==null&&x.days>=0)||dates.find(x=>x.days<0)||dates[0];
  let status='verify';
  if(requirement.applicability!=='unknown'&&requirement.owner!=='supporter'){
   if(!requirement.category)status=requirement.kind==='official'?'verify':'task';
   else if(!plan.walletAllowed)status='verify';
   else if(!selected)status='not_found';
   else if(selected.days===null)status='verify';
   else if(selected.days<0)status='expired';
   else if(selected.atDate!==null&&selected.atDate<=0)status='date_conflict';
   else status=selected.days<=30?'expiring':'wallet';
  }
  if(requirement.kind==='guidance')status=requirement.official?'verify':'task';
  if(manual==='available')status='physical';
  if(manual==='missing')status='missing';
  const complete=requirement.applicability!=='unknown'&&
   (status==='physical'||plan.done.includes(requirement.id)&&['task','verify','wallet','expiring'].includes(status)
    &&(!requirement.category||['wallet','expiring'].includes(status)));
  return {...requirement,status,complete,document:selected?.d||null,daysBeforePlan:selected?.atDate==null?null:-selected.atDate};
 });
 const applicable=rows.filter(row=>row.kind==='official'&&row.applicability!=='no');
 const completed=applicable.filter(row=>row.complete).length;
 return {rows,completed,total:applicable.length,remaining:applicable.length-completed,
  percent:applicable.length?Math.round(100*completed/applicable.length):null};
}
