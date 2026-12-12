'use strict';

const icons = {
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-7h6v7"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 list:'<rect x="5" y="4" width="15" height="17" rx="2"/><path d="M9 4V2m6 2V2M9 10h6m-6 5h6"/>',
 plane:'<path d="M17 21v-8l4 2v-3l-4-3V5a2 2 0 0 0-4 0v4l-9 4v3l9-3v8l-2 1v1h8v-1z"/>',
 building:'<path d="m3 8 9-5 9 5H3Zm2 3v7m5-7v7m4-7v7m5-7v7M3 21h18"/>',
 spark:'<path d="M12 2q1 9 10 10-9 1-10 10Q11 13 2 12q9-1 10-10ZM19 3v4m-2-2h4"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="m9 3-.7 3-2 .9-2.8-.9L2 9l2.3 2v2L2 15l1.5 3 2.8-.9 2 .9.7 3h6l.7-3 2-.9 2.8.9 1.5-3-2.3-2v-2L22 9l-1.5-3-2.8.9-2-.9L15 3z"/>',
 id:'<rect x="2" y="5" width="20" height="14" rx="3"/><circle cx="8" cy="11" r="2"/><path d="M5 16c0-3 6-3 6 0m3-6h5m-5 5h4"/>',
 file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8m-8 4h8"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 shield:'<path d="M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M2 20a7 7 0 0 1 14 0m0-15a3 3 0 0 1 0 6m2 3a6 6 0 0 1 4 6"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 send:'<path d="m22 2-7 20-4-9-9-4zM22 2 11 13"/>',
 print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
 alert:'<path d="M10 4a2.3 2.3 0 0 1 4 0l7 13a2 2 0 0 1-2 3H5a2 2 0 0 1-2-3zM12 9v4m0 3v.1"/>',
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
 car:'<path d="m5 10 2-5h10l2 5m-16 8v2m18-2v2M3 10h18v8H3zm3 4h2m8 0h2"/>',
 edit:'<path d="m14 5 5 5M4 20l5-1L21 7l-5-5L4 14z"/>',
 filter:'<path d="M4 7h16M7 12h10m-7 5h4"/><circle cx="8" cy="7" r="1.5" fill="currentColor"/><circle cx="15" cy="12" r="1.5" fill="currentColor"/>',
 more:'<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
 eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>'
};
const I = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.file}</svg>`;
const esc = (value='') => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const key = 'athar-demo-v1';
const demoSession = 'athar-demo-session';
const demoCredentials = Object.freeze({username:'demo',password:'AtharDemo123'});
const ISO = date => [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const future = days => { const date=new Date(); date.setDate(date.getDate()+days); return ISO(date); };
const diff = value => value ? Math.round((Date.parse(value)-Date.parse(future(0)))/86400000) : Infinity;
const uid = () => crypto.randomUUID();
let lang = localStorage.getItem('athar-language') || 'ar';
const T = (ar,en) => lang === 'ar' ? ar : en;
const pair = value => Array.isArray(value) ? T(...value) : value;
const fmt = value => value ? new Intl.DateTimeFormat(T('ar-PS','en-GB'),{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value)) : '—';
const sources = {moi:'https://www.moi.pna.ps/home',portal:'https://eportal.gov.ps/',procedure:'https://moidev.moi.gov.ps/Procedures.aspx',foreign:'https://www.mofa.pna.ps/',land:'https://www.pla.pna.ps/ar'};
const categories = {
 id:['الهوية الشخصية','National ID','id','blue'], passport:['جواز السفر','Passport','globe','blue'],
 birth:['شهادة الميلاد','Birth certificate','file',''], marriage:['الزواج والطلاق','Marriage and divorce','file','purple'],
 family:['السجل العائلي','Family record','users','purple'], deed:['كوشان الأراضي','Land deed','map','orange'],
 property:['ملكية العقارات','Property record','building','orange'], license:['رخصة القيادة','Driver’s licence','car','blue'],
 academic:['شهادة أكاديمية','Academic certificate','file','purple'], other:['وثائق أخرى','Other documents','folder','']
};
const cat = id => categories[id] || categories.other;
const nav = [
 ['/dashboard','الرئيسية','Overview','home'],['/documents','محفظة الوثائق','Document wallet','folder'],
 ['/readiness','جهّز معاملتك','Prepare Your Documents','list'],['/assistant','اسأل أثر','Ask ATHAR','spark'],
 ['/notifications','التذكيرات','Reminders','bell'],['/settings','الإعدادات','Settings','settings']
];
const goals = {
 service:['معاملة حكومية','Government service','building','راجع متطلبات المعاملة وقارنها بوثائقك.','Review the service and compare it with your wallet.'],
 travel:['سفر','Travel','plane','خطّط للوجهة وراجع صلاحية جواز السفر.','Plan your destination and review passport validity.'],
 land:['أرض أو عقار','Land or property','map','جمّع الكوشان والمستندات المرتبطة بالعقار.','Gather land and property records.'],
 family:['معاملة عائلية','Family paperwork','users','رتّب وثائق الشخص المعني وتحقق من المطلوب.','Organize the relevant family paperwork.'],
 custom:['خدمة أخرى','Other service','list','أنشئ قائمة تحضير مخصصة لاحتياجاتك.','Create a preparation checklist tailored to your needs.']
};
const services = [
 ['identity','تجديد الهوية الشخصية','Renew a national ID','الوثائق الشخصية','Personal documents','id','راجع بيانات هويتك الحالية واستفسر عن إجراءات التجديد.','Review your current ID and ask about renewal procedures.',['id']],
 ['passport','إصدار أو تجديد جواز سفر','Issue or renew a passport','الوثائق الشخصية','Personal documents','globe','حضّر الوثائق التي تود مراجعتها قبل التواصل مع الجهة المختصة.','Gather documents before contacting the relevant authority.',['passport','id']],
 ['birth','استخراج شهادة ميلاد','Obtain a birth certificate','الأحوال المدنية','Civil status','file','راجع السجلات العائلية المتوفرة وخطوات طلب الشهادة.','Review available family records and the certificate request process.',['birth','family']],
 ['marriage','وثائق الزواج والطلاق','Marriage and divorce records','الأحوال المدنية','Civil status','users','نظّم النسخ والسجلات العائلية ذات الصلة.','Organize the relevant certificates and family records.',['marriage','id']],
 ['family','مراجعة سجل عائلي','Review a family record','الأحوال المدنية','Civil status','users','راجع السجل العائلي والوثائق المرتبطة به.','Review the family record and related documents.',['family','birth']],
 ['property','تنظيم وثائق أرض أو عقار','Organize land or property records','الأراضي والعقارات','Land and property','map','اجمع الكوشان والوثائق المساندة في مكان واحد.','Gather land deeds and supporting records in one place.',['deed','property']],
 ['license','مراجعة رخصة القيادة','Review a driver’s licence','المركبات','Vehicles','car','راجع بيانات الرخصة واستفسر عن الجهة المختصة.','Review your licence and identify the responsible authority.',['license','id']],
 ['other','معاملة أخرى','Other service','خدمات أخرى','Other services','folder','أنشئ قائمة مخصصة وحدّد الجهة المرجعية لمعاملتك.','Create a custom checklist and identify the responsible authority.',[]]
];
const serviceName = id => { const s=services.find(entry=>entry[0]===id); return s ? T(s[1],s[2]) : ''; };
const goalsName = id => T(goals[id][0],goals[id][1]);
const doc = (id,title,category,expiry='',notes='',collection='personal') => ({id,title,category,expiry,issue:'',notes,tags:'',collection,related:[],demo:true});
function seed(){
 return {
  docs:[
   doc('id',['بطاقة الهوية الشخصية','National ID sample'],'id'),
   doc('passport',['جواز السفر التجريبي','Demo passport'],'passport',future(23),['سجل خيالي للتجربة.','Fictional demonstration record.']),
   doc('birth',['شهادة الميلاد','Birth certificate sample'],'birth'),
   doc('deed',['كوشان أرض العائلة','Family land deed sample'],'deed','',['سجل توضيحي لمجموعة أرض العائلة.','Illustrative record for the family land collection.'],'land-demo'),
   doc('academic',['شهادة التخرج','Graduation certificate sample'],'academic'),
   doc('license',['رخصة القيادة التجريبية','Demo driver’s licence'],'license',future(-9)),
   doc('family-birth',['شهادة ميلاد ليان','Layan’s demo birth certificate'],'birth','','','family-demo')
  ],
  collections:[{id:'land-demo',kind:'land',name:['أرض العائلة','Family land'],area:['منطقة تجريبية','Sample area'],notes:''},{id:'family-demo',kind:'family',name:['ليان · شخصية خيالية','Layan · fictional profile'],area:'',notes:''}],
  plans:[
   {id:'trip-demo',goal:'travel',destination:['الأردن','Jordan'],purpose:'visit',date:future(37),transit:'',compare:true,collection:'personal',done:['passport'],created:Date.now()},
   {id:'service-demo',goal:'service',service:'identity',compare:true,collection:'personal',done:[],created:Date.now()-1}
  ],
  read:[],review:[],chat:[],walletChat:false,walletChatPolicy:2,family:true,
  activity:[{title:['أُضيف جواز السفر التجريبي','Demo passport added'],date:future(-1)},{title:['تم بدء خطة سفر','Travel plan started'],date:future(-2)}]
 };
}
let state;
try { state=JSON.parse(localStorage.getItem(key)) || seed(); } catch { state=seed(); }
if(state.walletChatPolicy!==2){state.walletChat=false;state.walletChatPolicy=2;}
const save = () => { try {localStorage.setItem(key,JSON.stringify(state.conversations?{...state,chat:[]}:state));return true;} catch {notify(T('مساحة التخزين غير متاحة.','Browser storage is unavailable.'));return false;} };
if(!localStorage.getItem(key)) save();
const app=document.querySelector('#app'), dialog=document.querySelector('#dialog'), toast=document.querySelector('#toast');
let page='/', query=new URLSearchParams(), timer, docView='grid', docFilter='all', docSearch='', docSort='new', docValidity='all', walletFiltersOpen=false, collection='personal', serviceSearch='',serviceFilter='all', draft=null, chatting=false, chatGeneration=0;
function notify(message){toast.textContent=message;toast.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('show'),3400);}
function route(path, replace=false){
 path=canonicalPath(path);
 if(path.startsWith('/documents?filter=')){docValidity='all';docSearch='';}
 if(path.startsWith('/readiness')&&(page!=='/readiness'||path.includes('category=')))serviceSearch='';
 if(replace) history.replaceState({},'',path); else history.pushState({},'',path);
 render();
 if(path==='/readiness#saved-plans')document.querySelector('#saved-plans')?.scrollIntoView();
 else window.scrollTo(0,0);
}
const pathOf = () => location.pathname.replace(/\/$/,'') || '/';
const attr = (name,value) => ` ${name}="${esc(value)}"`;
const tile = (icon,tone='') => `<span class="tile ${tone}">${I(icon)}</span>`;
const badge = (text,tone='',icon='') => `<span class="badge ${tone}">${icon?I(icon):''}${esc(text)}</span>`;
const link = (path,title,icon='',style='') => `<a class="btn ${style}" href="${esc(path)}">${icon?I(icon):''}${esc(title)}</a>`;
const btn = (action,title,icon='',style='',value='') => `<button type="button" class="btn ${style}" data-act="${action}" data-value="${esc(value)}">${icon?I(icon):''}${esc(title)}</button>`;
const iconBtn = (action,title,icon,value='') => `<button type="button" class="iconbtn" title="${esc(title)}" aria-label="${esc(title)}" data-act="${action}" data-value="${esc(value)}">${I(icon)}</button>`;
const official = (url,label=T('المصدر الرسمي','Official reference')) => `<a class="source" href="${url}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
const disclaimer = () => T('أثَر نموذج أولي تجريبي مستقل، وليس تطبيقًا حكوميًا رسميًا. لا ترفع وثائقك الحقيقية في النسخة التجريبية.','ATHAR is an independent prototype. Use fictional documents only. It is not an official government application.');
const visibleDocs = () => state.docs.filter(d=>state.family || !state.collections.some(c=>c.id===d.collection && c.kind==='family'));
const attention = () => visibleDocs().filter(d=>diff(d.expiry)<=30).sort((a,b)=>a.expiry.localeCompare(b.expiry));
function validity(d){
 const days=diff(d.expiry);
 if(days<0)return 'expired';
 if(days<=30)return 'soon';
 return Number.isFinite(days)?'valid':'undated';
}
const validityInfo={
 all:['إجمالي الوثائق','Total documents','folder',''],
 valid:['سارية','Valid','check',''],
 soon:['قاربت على الانتهاء','Expiring soon','clock','orange'],
 expired:['منتهية','Expired','alert','red'],
 undated:['دون تاريخ انتهاء','No expiry date','file','gray']
};
function walletStatus(d){
 const [ar,en,icon,tone]=validityInfo[validity(d)];
 return badge(T(ar,en),tone,icon);
}

const status = d => diff(d.expiry)<0 ? badge(T('منتهية','Expired'),'red','alert') : diff(d.expiry)<=30 ? badge(T('قربت تنتهي','Expiring soon'),'orange','clock') : badge(d.expiry?T('مسجّلة','Recorded'):T('دون تاريخ انتهاء','No expiry recorded'),'', 'check');
const titleOf = p => p.research?.title ? pair(p.research.title) : p.goal==='travel' ? T('سفر إلى ','Travel to ')+pair(p.destination) : p.goal==='service' ? serviceName(p.service) : p.title || goalsName(p.goal);
const docPath = d => '/documents?collection='+encodeURIComponent(d.collection)+'&doc='+encodeURIComponent(d.id);
const planPath = p => '/readiness?plan='+encodeURIComponent(p.id);
const servicePath = id => '/readiness?goal=service&service='+encodeURIComponent(id);
function canonicalPath(path){
 const url=new URL(path,location.origin);
 const pathname=url.pathname.replace(/\/$/,'');
 const params=url.searchParams;
 if(pathname==='/travel'){
  if(!params.has('plan')&&!params.has('preview')){
   if(params.has('new')){params.delete('new');params.set('goal','travel');}
   else params.set('category','travel');
  }
 }else if(pathname==='/services'||pathname.startsWith('/services/')){
  const id=pathname.split('/')[2];
  if(services.some(s=>s[0]===id)){params.set('goal','service');params.set('service',id);}
 }else return path;
 return '/readiness'+(params.size?'?'+params:'')+url.hash;
}
const act = title => {state.activity.unshift({title,date:future(0)});state.activity=state.activity.slice(0,12);};
const head = (title,sub='',action='') => `<div class="page-head"><div><h1>${esc(title)}</h1><p class="muted">${esc(sub)}</p></div>${action}</div>`;
const section = (title,html,action='') => `<section class="section"><div class="heading"><h2>${esc(title)}</h2>${action}</div>${html}</section>`;
const empty = (text,action='',icon='folder') => `<div class="empty">${tile(icon)}<p class="muted">${esc(text)}</p>${action}</div>`;
const progress = percent => `<div class="progress" role="progressbar" aria-label="${T('تقدّم التحضير','Preparation progress')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div>`;
const field = (label,control,full=false) => `<label class="field ${full?'full':''}"><span>${esc(label)}</span>${control}</label>`;
const input = (name,value='',type='text',extra='') => `<input name="${name}" type="${type}" value="${esc(value)}" ${extra}>`;
const textarea = (name,value='',extra='') => `<textarea name="${name}" rows="3" ${extra}>${esc(value)}</textarea>`;
const select = (name,options,selected='',extra='') => `<select name="${name}" ${extra}>${options.map(([value,label])=>`<option value="${esc(value)}" ${value===selected?'selected':''}>${esc(label)}</option>`).join('')}</select>`;
const optCategories = () => Object.keys(categories).map(id=>[id,T(cat(id)[0],cat(id)[1])]);
const search = (name,value,placeholder) => `<label class="search">${I('search')}<input type="search" data-filter="${name}" value="${esc(value)}" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}"></label>`;
const form = (id,body,submit,icon='check',extra='') => `<form data-form="${id}" ${extra}>${body}<p class="error" role="alert"></p><div class="actions form-actions"><button class="btn" type="submit">${I(icon)}${esc(submit)}</button></div></form>`;

function shell(html){
 const active=page==='/'?'/dashboard':page;
 const current=nav.find(n=>active===n[0] || active.startsWith(n[0]+'/'));
 return `<div class="app-shell"><button class="nav-backdrop" type="button" data-act="menu-close" tabindex="-1" aria-label="${T('إغلاق القائمة','Close navigation')}"></button><aside class="rail" id="rail"><a class="brand" href="/" aria-label="ATHAR"><img src="/mark.svg" alt=""><span><b>أثَر</b><small>ATHAR</small></span></a>
 <div class="rail-close">${iconBtn('menu-close',T('إغلاق القائمة','Close navigation'),'close')}</div><p class="nav-label">${T('مساحة أثَر','ATHAR WORKSPACE')}</p>
 <nav class="nav" aria-label="${T('التنقل الرئيسي','Main navigation')}">${nav.slice(0,4).map(n=>navLink(n,current)).join('')}</nav>
 <div class="rail-bottom"><nav class="nav">${nav.slice(4).map(n=>navLink(n,current)).join('')}</nav><a class="profile" href="/settings"><span class="avatar">${I('user')}</span><span><b>${sessionStorage.getItem(demoSession)?T('مستخدم تجريبي','Demo user'):T('زائر أثَر','ATHAR visitor')}</b><br><span class="muted small">${T('مساحة تجريبية','Demo workspace')}</span></span></a></div></aside>
 <div><header class="topbar"><div class="row"><button type="button" class="iconbtn mobile-toggle" data-act="menu" aria-controls="rail" aria-expanded="false" aria-label="${T('القائمة','Menu')}">${I('menu')}</button><span class="crumb">${current?T(current[1],current[2]):'أثَر'}</span></div>
 <div class="top-actions">${page==='/'&&!sessionStorage.getItem(demoSession)?link('/login',T('تسجيل الدخول','Sign in'),'','secondary'):''}${btn('lang',T('English','العربية'),'globe','secondary')}<a class="iconbtn" href="/notifications" aria-label="${T('التذكيرات','Reminders')}">${I('bell')}${notices().some(n=>!state.read.includes(n.id))?'<span class="dot"></span>':''}</a></div></header>
 <main class="content" id="main">${html}<footer class="footer"><img src="/mark.svg" width="21" height="21" alt=""><span>${esc(disclaimer())}</span>${official(sources.moi,T('وزارة الداخلية','Ministry of Interior'))}${official(sources.portal,T('بوابة الخدمات','Service portal'))}</footer></main></div></div>`;
}
function navLink(n,current){return `<a href="${n[0]}" class="${n===current?'active':''}" ${n===current?'aria-current="page"':''}>${I(n[3])}${T(n[1],n[2])}</a>`;}
function homeHero(){
 return `<section class="hero" aria-labelledby="home-title">
  <div class="hero-copy">
   ${badge(T('نسخة تجريبية','Demo mode'),'','shield')}
   <h1 id="home-title">${T('حين تضيع الوثائق، لا ينبغي أن تضيع الحقوق.','Losing documents should never mean losing rights.')}</h1>
   <p>${T('نظّم وثائقك واستعد لمعاملاتك بخطوات ذكية وواضحة.','Organize your documents and prepare for services with clear, smart steps.')}</p>
  </div>
  <div class="hero-photo"><img src="/citizen-documents.webp" alt="${T('امرأة ترتّب وثائقها في مجلد على مكتب','A woman organizing documents in a folder at a desk')}" width="1200" height="800" fetchpriority="high"></div>
 </section>`;
}
function statCards(){
 const results = state.plans.map(plan=>({plan,progress:percent(plan)}));
 const stats=[
  [visibleDocs().length,T('وثائق محفوظة','Saved documents'),'folder','', '/documents'],
  [attention().length,T('وثائق تحتاج انتباه','Documents need attention'),'clock','orange','/notifications'],
  [results.filter(p=>p.progress<100).length,T('مشاوير قيد التجهيز','Plans in progress'),'list','blue','/readiness'],
  [results.reduce((total,p)=>total+items(p.plan).filter(i=>p.plan.done.includes(i.id)).length,0),T('مهام مكتملة','Completed tasks'),'check','purple','/readiness']
 ];
 return `<div class="stats">${stats.map(([count,name,icon,tone,href])=>`<a href="${href}" class="stat">${tile(icon,tone)}<div><b>${count}</b><span class="muted">${name}</span></div></a>`).join('')}</div>`;
}
function homeReminders(){
 const documents=attention().map(d=>({
  title:pair(d.title),date:d.expiry,path:docPath(d),
  label:walletStatus(d),icon:validity(d)==='expired'?'alert':'clock',
  tone:validity(d)==='expired'?'red':'orange'
 }));
 const deadlines=state.plans.filter(p=>p.goal==='travel'&&diff(p.date)>=0&&diff(p.date)<=14).map(p=>({
  title:titleOf(p),date:p.date,path:planPath(p),
  label:badge(T('موعد سفر قريب','Upcoming trip'),'orange'),icon:'plane',tone:'orange'
 }));
 const rows=[...documents,...deadlines].sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 return rows.length?rows.map(row=>`<a class="home-reminder" href="${row.path}">
  ${tile(row.icon,row.tone)}
  <div class="grow"><strong>${esc(row.title)}</strong><span class="home-reminder-meta">${row.label}
  <time class="muted small" datetime="${esc(row.date)}">${fmt(row.date)}</time></span></div>
  ${I('eye')}
 </a>`).join(''):empty(T('لا توجد تذكيرات عاجلة حاليًا.','There are no urgent reminders right now.'),'','bell');
}
function homePlan({plan,completion,done,total}){
 return `<article class="home-plan">
  <div class="home-plan-top">
   ${tile(goals[plan.goal][2])}<div class="grow"><h3>${esc(titleOf(plan))}</h3>
   ${plan.date?`<time class="muted small" datetime="${esc(plan.date)}">${fmt(plan.date)}</time>`:''}</div>
   <strong>${completion}%</strong>
  </div>
  ${progress(completion)}
  <div class="home-plan-footer"><span class="muted small">${T('مكتملة','Completed')} ${done} · ${T('متبقية','Remaining')} ${total-done}</span>
   ${link(planPath(plan),T('استكمال التحضير','Continue preparation'),'','secondary')}</div>
 </article>`;
}
function dashboard(){
 const pending=state.plans.map(plan=>({plan,...planProgress(plan)})).filter(p=>p.done<p.total)
  .sort((a,b)=>(b.plan.created||0)-(a.plan.created||0));
 const services=[
  ['/readiness','list','جهّز معاملتك','Prepare Your Documents','تحقق من متطلبات معاملتك.','Check what your transaction requires.'],
  ['/documents','folder','محفظة الوثائق','Document wallet','نظّم وثائقك وابحث عنها.','Organize and find your documents.'],
  ['/assistant','spark','اسأل أثر','Ask ATHAR','احصل على إرشادات مخصصة.','Get guidance for your situation.']
 ];
 return `<div class="home">
  ${homeHero()}
  <section class="home-services" aria-labelledby="home-services-title">
   <h2 id="home-services-title">${T('كيف يمكننا مساعدتك اليوم؟','How can we help you today?')}</h2>
   <div class="home-service-grid">${services.map(([url,icon,ar,en,arDesc,enDesc])=>`<a class="home-service" href="${url}">
    ${tile(icon)}<div><h3>${T(ar,en)}</h3><p class="muted">${T(arDesc,enDesc)}</p></div>
   </a>`).join('')}</div>
  </section>
  <div class="home-work">
   <section class="panel home-reminders" aria-labelledby="home-reminders-title">
    <div class="heading"><h2 id="home-reminders-title">${T('تحتاج انتباهك','Needs your attention')}</h2>
     ${link('/notifications',T('عرض التذكيرات','View reminders'),'','ghost')}</div>
    ${homeReminders()}
   </section>
   <section class="panel home-plans" aria-labelledby="home-plans-title">
    <div class="heading"><h2 id="home-plans-title">${T('معاملاتك قيد التحضير','Transactions in preparation')}</h2>
     ${link('/readiness#saved-plans',T('الخطط المحفوظة','Saved plans'),'','ghost')}</div>
    ${pending.length?pending.slice(0,3).map(homePlan).join(''):empty(
      T('لا توجد معاملات قيد التحضير حاليًا.','There are no transactions in preparation right now.'),
      link('/readiness?new=1',T('ابدأ خطة تحضير','Start a preparation plan'),'plus','secondary'),'list')}
   </section>
  </div>
 </div>`;
}
function planRow(p){return `<a class="list-row" href="${planPath(p)}">${tile(goals[p.goal][2],p.goal==='travel'?'blue':'')}<span class="grow"><strong>${esc(titleOf(p))}</strong><span class="muted small">${p.date?fmt(p.date):T('قائمة تحضير','Preparation checklist')}</span></span>${badge(percent(p)+'%',percent(p)===100?'':'gray')}</a>`;}
function collectionOptions(includeAll=false){
 return [['personal',T('وثائقي الشخصية','My personal documents')],...state.collections.filter(c=>state.family||c.kind!=='family').map(c=>[c.id,(c.kind==='land'?T('أرض · ','Land · '):T('عائلة · ','Family · '))+pair(c.name)]),...(includeAll?[['all',T('كل الوثائق غير العائلية','All non-family documents')]]:[])];
}
const walletCategories={
 all:['جميع الوثائق','All documents'],
 id:['الهوية الشخصية','Personal ID'],
 passport:['جوازات السفر','Passports'],
 civil:['الأحوال المدنية','Civil records',['birth','marriage','family']],
 land:['الأراضي والعقارات','Land and property',['deed','property']],
 license:['المركبات','Vehicles'],
 academic:['الوثائق الأكاديمية','Academic documents'],
 other:['أخرى','Other']
};
function walletDocuments(){
 const familyCollections=new Set(state.collections.filter(c=>c.kind==='family').map(c=>c.id));
 return visibleDocs().filter(d=>collection==='all'?!familyCollections.has(d.collection):d.collection===collection);
}
function walletSummary(docs){
 const counts={all:docs.length,valid:0,soon:0,expired:0,undated:0};
 for(const doc of docs)counts[validity(doc)]++;
 return `<div class="wallet-summary" aria-label="${T('ملخص حالة الوثائق','Document status summary')}">
 ${Object.entries(counts).map(([id,count])=>{
  if(id!=='all'&&!count&&docValidity!==id)return '';
  const [ar,en,,tone]=validityInfo[id];
  const label=id==='all'?T('وثائق','documents'):T(ar,en);
  return `<button class="wallet-summary-item ${tone}" type="button" data-act="doc-validity" data-value="${id}" aria-pressed="${docValidity===id}"><strong>${count}</strong> ${label}</button>`;
 }).join('')}</div>`;
}
function walletToolbar(){
 const applied=[
  ...(docFilter!=='all'?[[T(...walletCategories[docFilter].slice(0,2)),'category']]:[]),
  ...(docValidity!=='all'?[[T(...validityInfo[docValidity].slice(0,2)),'validity']]:[]),
  ...(collection!=='personal'?[[collectionOptions(true).find(([id])=>id===collection)[1],'collection']]:[])
 ];
 return `<section class="wallet-toolbar no-print" aria-label="${T('البحث والتصفية','Search and filters')}">
 <div class="wallet-toolbar-row">
 ${search('doc',docSearch,T('ابحث عن وثيقة...','Search for a document...'))}
 <button type="button" class="btn secondary wallet-filter-toggle" data-act="toggle-doc-filters" aria-expanded="${walletFiltersOpen}" aria-controls="wallet-filters">${I('filter')}${T('تصفية','Filter')}${applied.length?`<span class="wallet-filter-count" aria-hidden="true">${applied.length}</span>`:''}</button>
 <label class="wallet-sort"><span class="sr-only">${T('ترتيب حسب','Sort by')}</span>${select('sort',[['new',T('الأحدث','Newest')],['name',T('الاسم','Name')],['expiry',T('تاريخ الانتهاء','Expiry date')]],docSort,'data-select="sort"')}</label>
 <div class="wallet-view" role="group" aria-label="${T('طريقة العرض','Layout')}">
 ${[['grid','عرض شبكي','Grid view','grid'],['list','عرض قائمة','List view','list']].map(([id,ar,en,icon])=>`<button type="button" class="iconbtn" data-act="doc-view" data-value="${id}" aria-pressed="${docView===id}" title="${T(ar,en)}" aria-label="${T(ar,en)}">${I(icon)}</button>`).join('')}</div></div>
 <div class="wallet-filter-panel" id="wallet-filters" ${walletFiltersOpen?'':'hidden'}>
 ${field(T('نوع الوثيقة','Document category'),select('category',Object.entries(walletCategories).map(([id,[ar,en]])=>[id,T(ar,en)]),docFilter,'data-select="wallet-category"'))}
 ${field(T('حالة الصلاحية','Validity'),select('validity',Object.entries(validityInfo).map(([id,[ar,en]])=>[id,id==='all'?T('كل الحالات','All statuses'):T(ar,en)]),docValidity,'data-select="doc-validity"'))}
 ${field(T('المجموعة','Collection'),select('collection',collectionOptions(true),collection,'data-select="collection"'))}
 ${btn('reset-doc-filters',T('مسح التصفية','Clear filters'),'close','ghost')}
 </div>
 ${applied.length?`<div class="wallet-applied" aria-label="${T('التصفية المطبقة','Active filters')}">${applied.map(([label,id])=>`<button type="button" class="chip" aria-label="${esc(T('إزالة عامل التصفية: ','Remove filter: ')+label)}" data-act="remove-wallet-filter" data-value="${id}">${esc(label)}${I('close')}</button>`).join('')}</div>`:''}
 </section>`;
}
function documents(){
 if(!collectionOptions(true).some(([id])=>id===collection))collection='personal';
 if(!Object.hasOwn(walletCategories,docFilter))docFilter='all';
 const group=state.collections.find(c=>c.id===collection);
 const groupName=collectionOptions(true).find(([id])=>id===collection)[1];
 return `<div class="wallet">${head(T('محفظة الوثائق','Document Wallet'),T('نظّم وثائقك وتابع صلاحيتها بسهولة.','Organize your documents and track their validity.'),btn('new-doc',T('إضافة وثيقة','Add Document'),'plus'))}
 <section class="wallet-overview">
 <div class="wallet-collection-title">${I(group?.kind==='family'?'users':'folder')}<h2>${esc(groupName)}</h2></div>
 ${walletSummary(walletDocuments())}
 <div class="wallet-group-actions no-print">
 ${group?.kind==='land'?btn('print',T('اطبع الجرد','Print inventory'),'print','ghost'):''}
 ${btn('new-group',T('مجموعة جديدة','New collection'),'plus','ghost')}</div>
 </section>
 ${walletToolbar()}
 ${group?`<div class="wallet-collection-note small muted">${[pair(group.area),pair(group.notes)].filter(Boolean).map(esc).join(' · ')}
 <p>${group.kind==='land'?T('المجموعة للتنظيم الشخصي. إثبات الملكية لدى الجهة المختصة.','Use this collection for organization. The competent authority verifies ownership.'):T('أضف الوثائق الخيالية بموافقة صاحبها فقط.','Use fictional documents and obtain appropriate consent for family records.')}</p></div>`:''}
 <div id="doc-results">${documentResults()}</div></div>`;
}
function documentPreview(d,masked=Boolean(d.file)){
 const category=d.category;
 let format='record';
 if(category==='id'||category==='license') format=category;
 if(category==='passport') format='passport';
 if(['birth','marriage','academic'].includes(category))format=category==='academic'?'diploma':'certificate';
 const [ar,en]=cat(category);
 const sample=T('نموذج تجريبي','Demo sample');
 const handheld=format==='id'||format==='license';
 const paper=format==='certificate'||format==='diploma'||format==='record';
 const specimenLabel=T('وثيقة نموذجية','Specimen');
 const specimenDetails=format==='license'?T('فئة القيادة · نموذج','Licence class · sample'):
  format==='diploma'?T('سجل أكاديمي · نموذج','Academic record · sample'):
  format==='certificate'?T('سجل مدني','Civil record'):T('بيانات نموذجية','Sample fields');
 const markup=masked
  ? `<div class="sample-mask" aria-hidden="true"><i></i><i></i><i></i>${I('lock')}</div>`
  : `<div class="sample-document sample-${format}" aria-hidden="true">
   <div class="sample-heading"><span>${T(ar,en)}</span></div>
   ${format==='passport'?`<div class="sample-emblem">${I('globe')}</div><span class="sample-caption">${T('PASSPORT','جواز سفر')}</span>`:
   `<div class="sample-paper-content">${handheld?`<span class="sample-portrait">${I('user')}</span>`:''}
    <span class="sample-fields"><span class="sample-caption">${specimenDetails}</span>
     <span class="sample-lines"><i></i><i></i><i></i>${format==='record'?'<i></i>':''}</span></span>
    ${paper&&format!=='record'?'<span class="sample-seal"></span>':''}
   </div>`}
   <b class="sample-watermark">${specimenLabel}</b>
  </div>`;
 return `<div class="wallet-preview preview-${masked?'masked':format}">
 ${markup}<span class="preview-label">${masked?T('المرفق مخفي','Attachment hidden'):sample}</span>
 </div>`;
}

function documentResults(){
 const categories=walletCategories[docFilter]?.[2]||[docFilter];
 const q=docSearch.trim().toLowerCase();
 const docs=walletDocuments();
 const matching=docs.filter(d=>(docFilter==='all'||categories.includes(d.category))
  &&(docValidity==='all'||docValidity===validity(d))
  &&[pair(d.title),pair(d.notes),d.tags,T(cat(d.category)[0],cat(d.category)[1])].join(' ').toLowerCase().includes(q));
 if(docSort==='name')matching.sort((a,b)=>pair(a.title).localeCompare(pair(b.title),lang));
 if(docSort==='expiry')matching.sort((a,b)=>(a.expiry||'9999').localeCompare(b.expiry||'9999'));
 const filtered=q||docFilter!=='all'||docValidity!=='all';
 if(!matching.length){
  const allEmpty=!docs.length&&collection==='personal'&&!visibleDocs().length;
  const message=filtered
   ?q?T('لا توجد نتائج لهذا البحث.','No documents match this search.'):T('لا توجد وثائق تطابق التصفية.','No documents match these filters.')
   :allEmpty?T('محفظتك جاهزة لاستقبال وثائقك','Your wallet is ready for your documents')
   :T('لا توجد وثائق في هذه المجموعة بعد.','There are no documents in this collection yet.');
  return `<div class="panel wallet-empty">${tile(filtered?'search':'folder')}
   <div role="status"><h2>${message}</h2></div>
   ${allEmpty&&!filtered?`<p class="muted">${T('أضف وثيقتك الأولى لتبدأ بتنظيم مستنداتك ومتابعة صلاحيتها.','Add your first document to start organizing your records and tracking their validity.')}</p>`:''}
   ${filtered?btn('reset-doc-filters',T('مسح البحث والتصفية','Clear search and filters'),'close','secondary'):btn('new-doc',T('إضافة وثيقة','Add Document'),'plus')}</div>`;
 }
 const count=filtered?`<p class="wallet-count small muted" role="status">${matching.length} ${T('من','of')} ${docs.length} ${T('وثائق','documents')}</p>`:'';
 return count+`<div class="wallet-grid ${docView==='list'?'wallet-list':''}">${matching.map(d=>{
  const [ar,en]=cat(d.category);
  const type=T(ar,en),title=pair(d.title);
  const days=diff(d.expiry);
  const remaining=days===0?T('تنتهي اليوم','Expires today'):days>0&&days<=30?T('متبقي '+days+' يوم',''+days+' days left'):'';
  const categoryAddsMeaning=title.trim().toLowerCase()!==type.trim().toLowerCase()&&!title.includes(type);
  return `<article class="card wallet-card" data-validity="${validity(d)}">
   <a class="wallet-card-link" href="${docPath(d)}">
    ${documentPreview(d)}
    <div class="wallet-card-content">
     <h3>${esc(title)}</h3>
     ${categoryAddsMeaning?`<p class="wallet-kind">${type}</p>`:''}
     <div class="wallet-meta">${walletStatus(d)}${d.expiry?`<time datetime="${esc(d.expiry)}" title="${T('تاريخ الانتهاء','Expiry date')}">${fmt(d.expiry)}</time>`:''}
      ${remaining?`<span class="wallet-days">${remaining}</span>`:''}</div>
    </div>
   </a>
   <details class="wallet-menu no-print"><summary class="iconbtn" aria-label="${esc(T('إجراءات','Actions for')+' '+title)}">${I('more')}</summary>
    <div class="wallet-menu-panel">
     ${link(docPath(d),T('عرض الوثيقة','View Document'),'eye','ghost')}
     ${btn('edit-doc',T('تعديل','Edit'),'edit','ghost',d.id)}
     ${documentFile(d)?btn('wallet-download',T('تنزيل المرفق','Download attachment'),'file','ghost',d.id):''}
     ${btn('confirm-doc-delete',T('حذف','Delete'),'trash','ghost',d.id)}
    </div></details>
  </article>`;
 }).join('')}</div>`;
}
function refreshWallet(action='',value=''){
 render();
 if(action)document.querySelector(`[data-act="${action}"][data-value="${CSS.escape(value)}"]`)?.focus({preventScroll:true});
}
function modal(title,body,documentDetail=false){
 dialog.classList.toggle('document-detail',documentDetail);
 if(documentDetail)dialog.setAttribute('aria-labelledby','athar-dialog-title');
 else dialog.removeAttribute('aria-labelledby');
 if(!dialog.open) dialog.showModal();
 dialog.innerHTML=`<div class="heading"><h2 id="athar-dialog-title">${esc(title)}</h2>${iconBtn('close',T('إغلاق','Close'),'close')}</div>${body}`;
 (dialog.querySelector('form input:not([type=hidden]),form select')||dialog.querySelector('button'))?.focus();
}
function documentFile(d){
 return d.file&&/^data:(image\/(png|jpeg|webp)|application\/pdf);base64,[\w+/=]+$/.test(d.file.data)?d.file:null;
}
function viewDocument(id){
 const d=visibleDocs().find(x=>x.id===id);
 if(!d) return;
 const group=collectionOptions().find(([key])=>key===d.collection)?.[1];
 const related=visibleDocs().filter(x=>x.collection===d.collection && (d.related?.includes(x.id)||x.related?.includes(d.id)));
 const file=documentFile(d);
 const viewer=file?(file.type==='application/pdf'
  ?`<iframe class="preview document-file-preview" title="${T('معاينة ملف PDF','PDF preview')}" src="${esc(file.data)}"></iframe>`
  :`<img class="preview document-file-preview" src="${esc(file.data)}" alt="${T('معاينة الملف التجريبي','Demo file preview')}">`)
  :documentPreview(d,false);
 const [ar,en]=cat(d.category);
 const metadata=[
  [T('نوع الوثيقة','Document type'),T(ar,en)],
  [T('المجموعة','Collection'),group],
  [T('تاريخ الإصدار','Issue date'),d.issue?fmt(d.issue):T('غير مسجّل','Not recorded')],
  [T('تاريخ الانتهاء','Expiry date'),d.expiry?fmt(d.expiry):T('دون تاريخ انتهاء','No expiry date recorded')]
 ];
 if(d.notes)metadata.push([T('الملاحظات','Notes'),pair(d.notes)]);
 if(d.tags)metadata.push([T('الوسوم','Tags'),d.tags]);
 modal(pair(d.title),`<div class="document-detail-layout">
  <section class="document-detail-media" aria-labelledby="document-preview-title">
   <h3 id="document-preview-title">${T('معاينة الوثيقة','Document preview')}</h3>
   ${viewer}
   ${file?`<a class="btn secondary" href="${esc(file.data)}" download="${esc(file.name)}">${I('file')}${T('تنزيل المرفق','Download attachment')}</a>
    <span class="small muted document-file-name">${esc(file.name)}</span>`:
    `<p class="muted small">${T('لا يوجد ملف مرفق.','No attachment.')}</p>`}
  </section>
  <section class="document-detail-meta" aria-labelledby="document-details-title">
   <div class="document-detail-heading"><h3 id="document-details-title">${T('بيانات الوثيقة','Document details')}</h3>${walletStatus(d)}</div>
   <dl>${metadata.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
   ${related.length?`<div class="document-related"><h4>${T('وثائق مرتبطة','Related documents')}</h4><div class="actions">${related.map(x=>link(docPath(x),pair(x.title),'file','secondary')).join('')}</div></div>`:''}
  </section>
 </div>
 <div class="document-detail-notice">${I('shield')}<p>${T('هذه البيانات تجريبية. راجع الجهة المختصة للتأكد من قبول الوثيقة.','These records are for demonstration. Confirm document acceptance with the responsible authority.')}</p></div>
 <div class="actions document-detail-actions">${btn('edit-doc',T('تعديل','Edit'),'edit','',d.id)}${btn('confirm-doc-delete',T('حذف','Delete'),'trash','secondary',d.id)}</div>`,true);
}
function documentForm(id='', category='', targetCollection='', previous=null){
 const existing=id?visibleDocs().find(x=>x.id===id):null;
 if(id&&!existing)return;
 const d=previous?.document||existing;
 const selected=d?.collection||targetCollection||((page==='/documents'&&collection!=='all')?collection:'personal');
 const type=d?.category||category||'id';
 const hideExpiry=!['id','passport','license','other'].includes(type)&&!d?.expiry;
 const expiry=field(T('تاريخ الانتهاء (اختياري)','Expiry date (optional)'),input('expiry',d?.expiry,'date'));
 const fields=`<div class="document-form">
 <fieldset><legend>${T('بيانات الوثيقة','Document details')}</legend>
 <div class="form-grid">
 ${field(T('نوع الوثيقة','Document type'),select('category',optCategories(),type,'data-select="doc-type"'))}
 ${field(T('المجموعة','Collection'),select('collection',collectionOptions(),selected,'data-select="doc-group"'))}
 ${field(T('اسم الوثيقة','Document title'),input('title',pair(d?.title),'text','required maxlength="100"'),true)}
 ${field(T('تاريخ الإصدار (اختياري)','Issue date (optional)'),input('issue',d?.issue,'date'))}
 <div class="optional-expiry" ${hideExpiry?'hidden':''}>${expiry}</div>
 </div><button type="button" class="btn ghost" data-act="show-expiry" ${hideExpiry?'':'hidden'}>${I('plus')}${T('إضافة تاريخ انتهاء','Add an expiry date')}</button>
 </fieldset>
 <fieldset><legend>${T('المرفق','Attachment')}</legend>
 ${field(T('رفع صورة أو ملف الوثيقة (اختياري)','Upload an image or document (optional)'),'<input class="file-entry" name="file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" aria-describedby="wallet-upload-info">')}
 <p class="muted small" id="wallet-upload-info">${T('ملف تجريبي فقط · PDF أو PNG أو JPG أو WebP حتى 1 ميغابايت.','Demo files only. PDF, PNG, JPG or WebP up to 1 MB.')}</p>
 <p class="small" role="status" id="wallet-upload-status"></p>
 <progress hidden aria-label="${T('قراءة الملف','Reading attachment')}"></progress>
 ${existing?.file?`<label class="check"><input type="checkbox" name="removeFile" ${previous?.remove?'checked':''}>${T('إزالة الملف الحالي','Remove existing attachment')}</label>`:''}
 </fieldset>
 <fieldset><legend>${T('ملاحظات وتنظيم','Notes and organization')}</legend>
 ${field(T('ملاحظات (اختياري)','Notes (optional)'),textarea('notes',pair(d?.notes),'maxlength="400"'))}
 <details class="optional-fields" ${d?.tags?'open':''}><summary>${T('وسوم البحث','Search tags')}</summary><div class="form-grid">
 ${field(T('وسوم','Tags'),input('tags',d?.tags,'text','maxlength="160"'),true)}</div></details>
 <div class="field" id="related-docs">${relatedField(selected,id,d?.related||[])}</div>
 </fieldset></div>`;
 modal(existing?T('تعديل الوثيقة','Edit document'):T('إضافة وثيقة','Add a document'),form('doc',fields,T('راجع الوثيقة','Review document'),'check',attr('data-id',id)));
 if(previous?.upload){
  const transfer=new DataTransfer();
  transfer.items.add(previous.upload);
  dialog.querySelector('[name=file]').files=transfer.files;
 }
}
function setExpiryVisibility(form,force=false){
 const field=form.querySelector('.optional-expiry');
 const button=form.querySelector('[data-act=show-expiry]');
 if(!field||!button)return;
 const show=force||['id','passport','license','other'].includes(form.elements.category.value)||Boolean(form.elements.expiry.value);
 field.hidden=!show;button.hidden=show;
}
function relatedField(group,id,selected){
 if(!state.collections.some(c=>c.id===group&&c.kind==='land')) return '';
 const choices=state.docs.filter(d=>d.collection===group&&d.id!==id);
 return choices.length?`<span>${T('وثائق مرتبطة','Related documents')}</span>${choices.map(d=>`<label class="check"><input name="related" value="${d.id}" type="checkbox" ${selected.includes(d.id)?'checked':''}>${esc(pair(d.title))}</label>`).join('')}`:'';
}
function asData(file,progress){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result);
  reader.onerror=()=>reject(Error(T('تعذّرت قراءة الملف. حاول اختيار الملف من جديد.','Could not read the file. Try selecting it again.')));
  reader.onprogress=event=>{
   if(event.lengthComputable){progress.max=event.total;progress.value=event.loaded;}
  };
  reader.readAsDataURL(file);
 });
}
let reviewDocument=null, reviewAttachment=null;
async function validateDocument(el,f){
 const id=el.dataset.id, old=state.docs.find(d=>d.id===id);
 const title=String(f.get('title')).trim(), issue=f.get('issue'), expiry=f.get('expiry');
 if(!title) throw Error(T('اكتب اسم الوثيقة.','Enter a document title.'));
 if(issue&&expiry&&expiry<issue) throw Error(T('تاريخ الانتهاء لازم يكون بعد تاريخ الإصدار.','Expiry must be on or after the issue date.'));
 const upload=f.get('file');
 const progress=el.querySelector('progress');
 const feedback=el.querySelector('#wallet-upload-status');
 feedback.textContent='';
 progress.hidden=true;
 let file=f.has('removeFile')?null:old?.file;
 if(upload?.size){
  const types=['application/pdf','image/jpeg','image/png','image/webp'];
  if(!types.includes(upload.type)||upload.size>1024*1024) throw Error(T('اختر PDF أو صورة (PNG أو JPG أو WebP) أقل من 1 ميغابايت.','Choose a PDF, PNG, JPG or WebP file up to 1 MB.'));
  progress.removeAttribute('value');
  progress.hidden=false;
  feedback.textContent=T('جارٍ قراءة المرفق…','Reading attachment…');
  try{
   const bytes=new Uint8Array(await upload.slice(0,12).arrayBuffer());
    const ascii=String.fromCharCode(...bytes);
   if(!(upload.type==='application/pdf'&&ascii.startsWith('%PDF-') || upload.type==='image/png'&&ascii.slice(1,4)==='PNG'&&bytes[0]===137 || upload.type==='image/jpeg'&&bytes[0]===255&&bytes[1]===216 || upload.type==='image/webp'&&ascii.startsWith('RIFF')&&ascii.slice(8,12)==='WEBP')) throw Error(T('محتوى الملف لا يطابق نوعه.','The file contents do not match its type.'));
   file={name:upload.name,type:upload.type,data:await asData(upload,progress)};
  }finally{
   progress.hidden=true;
   feedback.textContent='';
  }
 }
 if(!el.isConnected||!dialog.open)return;
 reviewAttachment={upload:upload?.size?upload:null,remove:f.has('removeFile')};
 reviewDocument={id:id||uid(),title,category:f.get('category'),collection:f.get('collection'),issue,expiry,tags:String(f.get('tags')).trim(),notes:String(f.get('notes')).trim(),related:f.getAll('related'),file,demo:true};
 modal(T('راجع الوثيقة','Review document'),`<div class="list-row">${tile(cat(reviewDocument.category)[2])}<div><h3>${esc(title)}</h3><p class="muted">${esc(collectionOptions().find(([key])=>key===reviewDocument.collection)?.[1])} · ${T(cat(reviewDocument.category)[0],cat(reviewDocument.category)[1])}</p></div></div>
 <p class="spaced">${T('تاريخ الإصدار','Issue date')} · ${fmt(issue)}<br>${T('تاريخ الانتهاء','Expiry date')} · ${fmt(expiry)}<br>${esc(reviewDocument.file?.name||T('بدون ملف مرفق','No attachment'))}</p>${reviewDocument.notes?`<p class="spaced">${esc(reviewDocument.notes)}</p>`:''}${reviewDocument.tags?`<p class="small muted">${esc(reviewDocument.tags)}</p>`:''}
 <div class="banner">${T('تحقّق من البيانات قبل الحفظ في هذا المتصفح.','Review the information before saving it in this browser.')}</div><div class="actions">${btn('save-doc',T('احفظ الوثيقة','Save document'),'check')}${btn('back-review',T('رجوع للتعديل','Back to editing'),'edit','secondary')}</div>`);
}
function newGroup(){
 modal(T('مجموعة جديدة','New collection'),form('group',`<div class="form-grid">
 ${field(T('نوع المجموعة','Collection type'),select('kind',state.family?[['land',T('أرض أو عقار','Land or property')],['family',T('عائلة','Family')]]:[['land',T('أرض أو عقار','Land or property')]]))}
 ${field(T('اسم المجموعة','Collection name'),input('name','','text','required maxlength="80"'))}
 ${field(T('المنطقة أو البلدية (اختياري)','Area or municipality (optional)'),input('area','','text','maxlength="80"'),true)}
 ${field(T('ملاحظات','Notes'),textarea('notes','','maxlength="400"'),true)}</div><p class="banner">${T('استخدم أسماء وتفاصيل خيالية.','Use fictional names and details.')}</p>`,T('أنشئ المجموعة','Create collection'),'folder'));
}
const purposes=[['tourism','سياحة','Tourism'],['study','دراسة','Study'],['work','عمل','Work'],['visit','زيارة عائلية','Family visit'],['other','أخرى','Other']];
const entry = (id,ar,en,category='',url='') => ({id,label:[ar,en],category,url});
function items(p){
 if(p.research)return p.requirements.map(r=>({...r,category:r.owner==='supporter'?'':r.category}));
 const category=id=>entry(id,cat(id)[0],cat(id)[1],id);
 const verify=entry('official','راجع المتطلبات مع الجهة المختصة','Confirm requirements with the responsible authority','',sources.portal);
 switch(p.goal){
  case 'travel': {
   const supporting={
    study:['راجع خطاب القبول والمستندات الدراسية','Review admission and study documents'],
    work:['راجع مستندات العمل مع الجهة المستضيفة','Review work documents with the host organization'],
    visit:['راجع تفاصيل الزيارة ووثائق الاستضافة إن لزم','Review visit and host information if applicable'],
    tourism:['راجع تفاصيل الإقامة ومسار الرحلة','Review accommodation and itinerary'],
    other:['راجع المستندات المساندة لغرض السفر','Review supporting documents for your travel purpose']
   };
   return [
    entry('passport','راجع صلاحية جواز السفر','Review passport validity','passport'),
    entry('entry','تحقّق من التأشيرة أو إذن الدخول مع السفارة أو جهة الهجرة للوجهة','Confirm visa or entry permission with the destination embassy or immigration authority','',sources.foreign),
    ...(p.transit?[entry('transit','تحقّق من شروط العبور في '+p.transit,'Confirm transit rules for '+p.transit,'',sources.foreign)]:[]),
    entry('support',...(supporting[p.purpose]||supporting.other)),
    entry('itinerary','راجع تاريخ السفر ومسار الرحلة','Review your travel date and itinerary')
   ];
  }
  case 'service': {
   const service=services.find(s=>s[0]===p.service);
   return [...(service?.[8]||[]).map(category),{...verify,url:['property','license','other'].includes(p.service)?sources.portal:sources.procedure},entry('steps','دوّن الخطوات والنسخ المطلوبة بعد التواصل','Record the steps and copies required after contacting the authority')];
  }
  case 'land': return [category('deed'),category('property'),entry('inventory','راجع جرد الوثائق والملفات المرتبطة','Review your inventory and related files'),{...verify,url:sources.land}];
  case 'family': return [category('family'),category('birth'),entry('consent','تأكّد من الموافقة المناسبة لاستخدام الوثائق','Confirm consent to use these documents'),verify];
  default: return (p.custom||[]).map((label,i)=>({id:'custom-'+i,label})).concat(verify);
 }
}
function planProgress(p){
 if(p.research&&readinessEngine){
  const {rows,total,completed,percent}=enrichedReadiness(p);
  if(total)return {total,done:completed,completion:percent};
  const guidance=rows.filter(r=>r.kind==='guidance');
  const done=guidance.filter(r=>r.complete).length;
  return {total:guidance.length,done,completion:guidance.length?Math.round(100*done/guidance.length):0};
 }
 const rows=items(p);
 const total=rows.length;
 const done=rows.filter(i=>p.done.includes(i.id)).length;
 return {total,done,completion:total?Math.round(100*done/total):0};
}
function percent(p){return planProgress(p).completion;}
function checklist(p,preview=false){
 const rows=items(p);
 const completion=percent(p);
 const groupName=collectionOptions().find(([id])=>id===p.collection)?.[1];
 const matched=i=>p.compare&&i.category?visibleDocs().filter(d=>d.collection===p.collection&&d.category===i.category):[];
 const available=rows.filter(i=>matched(i).length).length;
 const remaining=rows.filter(i=>!p.done.includes(i.id));
 const officialCount=rows.filter(i=>i.url).length;
 const expiredCount=rows.filter(i=>matched(i).some(d=>validity(d)==='expired')).length;
 const warning=p.goal==='travel'&&p.compare&&matched(rows[0]).some(d=>d.expiry && p.date && d.expiry<=p.date);
 return `<section class="panel checklist"><div class="heading"><div><h2>${esc(titleOf(p))}</h2><p class="muted">${p.date?fmt(p.date)+' · ':''}${T('قائمة تحضير شخصية','Personal preparation checklist')}</p></div>${badge(completion===100?T('جاهزة للمراجعة','Ready to review'):T('قيد التحضير','In preparation'),completion===100?'':'orange')}</div>
 <div class="row"><b>${completion}%</b><div class="grow">${progress(completion)}</div><span class="muted small">${rows.length-remaining.length} / ${rows.length}</span></div>
 <div class="row spaced"><span class="badge">${available} ${T('موجودة بالمحفظة','in wallet')}</span><span class="badge gray">${remaining.length} ${T('متبقية','remaining')}</span><span class="badge orange">${officialCount} ${T('للتحقق الرسمي','official checks')}</span>${expiredCount?badge(expiredCount+' '+T('وثائق منتهية','expired documents'),'red','alert'):''}</div>
 ${p.compare?`<p class="muted small spaced">${T('المقارنة مع','Compared with')} ${esc(groupName||T('مجموعة غير متاحة','Unavailable collection'))}</p>`:`<p class="muted small spaced">${T('مقارنة المحفظة غير مفعّلة لهذه القائمة.','Wallet comparison is off for this checklist.')}</p>`}
 ${p.available?`<p class="muted small spaced">${T('الوثائق التي ذكرت أنها متوفرة','Documents you listed as available')} · ${esc(p.available)}</p>`:''}
 ${p.transit?`<p class="muted small">${T('بلد العبور','Transit country')} · ${esc(p.transit)}</p>`:''}
 ${warning?`<p class="banner warn">${I('alert')} ${T('يوجد جواز مسجّل ينتهي في موعد السفر أو قبله. راجع صلاحية جوازك ومتطلبات الوجهة.','A recorded passport expires on or before the trip. Review passport validity and destination requirements.')}</p>`:''}
 ${rows.slice().sort((a,b)=>Number(p.done.includes(a.id))-Number(p.done.includes(b.id))).map(i=>{
   const matches=matched(i);
   const record=matches[0];
   const label=pair(i.label);
   return `<div class="list-row">
    <input class="item-check" type="checkbox" data-check="${i.id}" data-plan="${p.id}" aria-label="${esc(label)}" ${p.done.includes(i.id)?'checked':''}>
    <div class="grow"><strong>${esc(label)}</strong>
    ${record?matches.map(d=>`<a href="${docPath(d)}" class="source small">${esc(pair(d.title))}</a>${d.expiry?` <span class="muted small">· ${fmt(d.expiry)}</span>`:''} ${diff(d.expiry)<=30?walletStatus(d):''}<br>`).join(''):i.url?official(i.url,p.goal==='travel'?T('مرجع للتواصل الرسمي','Official contact reference'):T('راجع المصدر الرسمي','Review the official reference')):''}
    </div>
    ${i.url?badge(T('تأكد من الجهة الرسمية','Official verification needed'),'orange'):record?badge(T('موجودة بمحفظتك','In your wallet')):i.category&&p.compare?badge(T('غير مضافة إلى المحفظة','Not added to wallet'),'gray'):badge(T('تحتاج إلى تأكيد','Needs confirmation'),'gray')}
    ${i.category&&!record?btn('add-missing',T('أضف وثيقة','Add document'),'plus','ghost',i.category+'|'+p.collection):''}
   </div>`;
 }).join('')}
 <div class="banner ${officialCount?'warn':''}">${completion===100?T('علّمت كل البنود كمكتملة. احتفظ بالقائمة للمراجعة.','You’ve marked all items complete. Keep the checklist for reference.'):T('الخطوة التالية','Next step')+' · '+esc(pair(remaining[0]?.label))}<br>${T('وجود وثيقة أو إكمال بند لا يثبت القبول الرسمي. تأكّد من الشروط لدى الجهة المختصة.','A wallet record or completed item does not establish official acceptance. Confirm requirements with the responsible authority.')}</div>
 <div class="actions no-print">${preview?btn('save-plan',T('احفظ القائمة للمتابعة لاحقًا','Save and resume later'),'check'):btn('edit-plan',T('تعديل الخطة','Edit plan'),'edit','secondary',p.id)}${btn('print',T('اطبع الملخّص','Print summary'),'print','secondary')}${preview?'':btn('review-plan',state.review.includes(p.id)?T('إلغاء تذكير المراجعة','Remove review reminder'):T('ذكّرني بمراجعة الخطة','Remind me to review'),'bell','ghost',p.id)}${preview?'':btn('confirm-plan-delete',T('حذف','Delete'),'trash','ghost',p.id)}</div>
 </section>`;
}
function stepper(step){
 return `<div class="steps" aria-label="${T('خطوات التحضير','Preparation steps')}">${[[1,'اختيار الخدمة','Select a service'],[2,'تفاصيل المعاملة','Transaction details'],[3,'فحص الجاهزية','Readiness check']].map(([n,ar,en])=>`<div class="step ${step===n?'active':''}" ${step===n?'aria-current="step"':''}><span>${step>n?I('check'):n}</span>${T(ar,en)}</div>`).join('')}</div>`;
}
function planForm(goal,existing,serviceId){
 const p=existing||{};
 let fields='';
 if(goal==='travel'){
  fields=field(T('بلد الوجهة','Destination country'),input('destination',pair(p.destination),'text','required maxlength="80"'))
   +field(T('غرض السفر','Travel purpose'),select('purpose',purposes.map(([id,ar,en])=>[id,T(ar,en)]),p.purpose||'tourism'))
   +field(T('تاريخ السفر','Travel date'),input('date',p.date,'date','required'))
   +field(T('بلد العبور (اختياري)','Transit country (optional)'),input('transit',p.transit,'text','maxlength="80"'))
   +field(T('وثائق متوفرة عندك (اختياري)','Documents you have (optional)'),input('available',p.available,'text','maxlength="180"'),true);
 }else if(goal==='service'){
  fields=existing
   ? field(T('اختَر المعاملة','Choose a service'),select('service',services.map(s=>[s[0],T(s[1],s[2])]),serviceId,'data-select="plan-service"'),true)
   : input('service',serviceId,'hidden');
 }else{
  fields=field(goal==='land'?T('اسم العقار أو الأرض','Property or parcel name'):goal==='family'?T('اسم المعاملة العائلية','Family task name'):T('اسم خطة التحضير','Plan name'),input('title',p.title,'text','required maxlength="100"'),true);
  if(goal==='custom') fields+=field(T('أضف بندًا واحدًا في كل سطر','Add your items, one per line'),textarea('custom',p.custom?.join('\n'),'required maxlength="1000"'),true);
 }
 const groups=collectionOptions();
 const expected=state.collections.find(c=>c.kind===goal&&(state.family||goal!=='family'));
 fields+=field(T('المجموعة للمقارنة','Collection for comparison'),select('collection',groups,p.collection||expected?.id||'personal'),true);
 return `<section class="panel"><h2>${T('إعداد فحص الجاهزية','Set up the readiness check')}</h2><p class="muted spaced">${T('أضف التفاصيل اللازمة لإعداد قائمة التحضير.','Add the details needed to prepare your checklist.')}</p>
 ${form('plan',`<div class="form-grid spaced">${fields}</div><label class="check spaced"><input name="compare" type="checkbox" ${p.compare?'checked':''}>${T('أوافق على مقارنة بيانات الوثائق في المجموعة المختارة مع القائمة.','Compare document metadata in the selected collection with this checklist.')}</label>`,existing?.id&&state.plans.some(x=>x.id===existing.id)?T('حدّث القائمة','Update checklist'):T('افحص الجاهزية','Check readiness'),'list',attr('data-goal',goal)+attr('data-id',p.id||''))}
 </section>`;
}
const serviceGroups={
 all:['جميع الخدمات','All services'],
 personal:['الوثائق الشخصية','Personal documents'],
 identity:['الهوية الشخصية','Personal identity'],
 passport:['جوازات السفر','Passports'],
 recovery:['استعادة الوثائق والحالات الخاصة','Document recovery and special cases'],
 civil:['الأحوال المدنية','Civil status'],
 property:['الأراضي والعقارات','Land and property'],
 vehicle:['المركبات','Vehicles'],
 travel:['سفر','Travel'],
 other:['خدمات أخرى','Other services']
};
const serviceGroupById={identity:'personal',passport:'personal',birth:'civil',marriage:'civil',family:'civil',property:'property',license:'vehicle',other:'other'};
const findService=id=>services.find(s=>s[0]===id);
function serviceDetails(goal, service){
 const s=service || (goal==='land'?findService('property'):null);
 if(goal==='travel'){
  return `<section class="panel readiness-detail">
   <h2>${T('التحضير للسفر','Prepare for travel')}</h2>
   <p>${T('راجع صلاحية جوازك وحدّد الوجهة وغرض السفر. تحقّق من شروط الدخول والعبور لدى الجهة المختصة.','Review passport validity and specify your destination and purpose. Confirm entry and transit requirements with the responsible authority.')}</p>
   <p><strong>${T('الجهة المسؤولة','Responsible authority')}</strong> · ${T('سفارة الوجهة أو سلطة الهجرة المختصة.','The destination embassy or immigration authority.')}</p>
   <p><strong>${T('وثائق للمراجعة','Documents to review')}</strong> · ${T('جواز السفر وأي مستندات داعمة تطلبها الجهة المختصة.','Passport and supporting documents requested by the responsible authority.')}</p>
   <div class="actions">${official(sources.foreign,T('وزارة الخارجية الفلسطينية','Palestinian Ministry of Foreign Affairs'))}${official(sources.portal,T('بوابة الخدمات الحكومية','Government services portal'))}
   ${link('/documents?filter=passport',T('راجع جوازات السفر','Review passports'),'globe','secondary')}</div>
  </section>`;
 }
 const name=s?T(s[1],s[2]):goalsName(goal);
 const desc=s?T(s[6],s[7]):T(goals[goal][3],goals[goal][4]);
 const references=s?.[8]||(goal==='family'?['family','birth']:[]);
 const interior=s&&['identity','passport','birth','marriage','family'].includes(s[0]);
 const land=s?.[0]==='property';
 const authority=land?T('سلطة الأراضي الفلسطينية','Palestinian Land Authority'):interior?T('وزارة الداخلية الفلسطينية','Palestinian Ministry of Interior'):T('تحقّق من الجهة المختصة عبر بوابة الخدمات الحكومية.','Confirm the responsible authority through the government services portal.');
 return `<section class="panel readiness-detail">
 <h2>${esc(name)}</h2><p>${esc(desc)}</p>
 <p><strong>${T('الجهة المسؤولة','Responsible authority')}</strong> · ${authority}</p>
 <div class="readiness-reference-grid"><div>
  <h3>${T('وثائق للمراجعة','Documents to review')}</h3>
  ${references.length?`<ul>${references.map(id=>`<li>${T(cat(id)[0],cat(id)[1])}</li>`).join('')}</ul>`:`<p>${T('حدّد الوثائق مع الجهة المختصة وفق نوع المعاملة.','Confirm the documents with the responsible authority for your transaction.')}</p>`}
 </div><div>
  <h3>${T('الإجراءات','Procedure')}</h3>
  <ol><li>${T('راجع وصف الخدمة لدى الجهة المسؤولة.','Review the service with the responsible authority.')}</li><li>${T('أكّد المتطلبات والوثائق الأصلية المطلوبة.','Confirm requirements and which originals are needed.')}</li><li>${T('قارن الوثائق بمحفظتك وأعد قائمة التحضير.','Compare your documents with your wallet and prepare a checklist.')}</li></ol>
 </div></div>
 <p class="banner warn">${T('القائمة إرشادية. تحقّق من المتطلبات والإجراءات الرسمية لدى الجهة المختصة.','This list is for preparation. Confirm official requirements and procedures with the responsible authority.')}</p>
 <div class="actions">${interior?official(sources.procedure,T('إجراءات وزارة الداخلية','Ministry of Interior procedures')):''}${land?official(sources.land,T('سلطة الأراضي الفلسطينية','Palestinian Land Authority')):''}${official(sources.portal,T('بوابة الخدمات الحكومية','Government services portal'))}</div>
 </section>`;
}
let readinessKnowledge=null, readinessLoadFailed=false;
const jurisdictionLabels={west_bank:['الضفة الغربية','West Bank'],gaza:['قطاع غزة','Gaza'],abroad:['خارج فلسطين','Outside Palestine'],unknown:['غير محدد','Not specified']};
const recordGroupLabels={
 identity:['الهوية الشخصية','Personal identity','id'],
 passport:['جوازات السفر','Passports','globe'],
 civil:['الأحوال المدنية','Civil affairs','users'],
 property:['الأراضي والعقارات','Land and property','map'],
 vehicle:['المركبات ورخص القيادة','Vehicles and licences','car'],
 recovery:['استعادة الوثائق والحالات الخاصة','Document recovery and special cases','shield'],
 travel:['التحضير للسفر','Travel preparation','plane'],
 other:['قائمة تحضير مخصصة','Custom checklist','list']
};
const recordGroupDescriptions={
 identity:['إصدار الهوية واستبدالها وتصحيح بياناتها','Issue, replace or correct an ID card'],
 passport:['الإصدار والتجديد وحالات الفقدان','Issuance, renewal and lost passports'],
 civil:['الميلاد والوفاة والزواج والسجل العائلي','Birth, death, marriage and family records'],
 property:['سندات التسجيل ووثائق الملكية','Land registration and ownership records'],
 vehicle:['إصدار رخص القيادة وتجديدها واستبدالها','Issue, renew or replace a driving licence'],
 recovery:['خطط إرشادية للفقدان والتلف واختلاف البيانات','Guided plans for loss, damage and discrepancies'],
 travel:['قائمة شخصية للوجهة وموعد الرحلة','Personal checklist for your destination and travel date'],
 other:['أضف بنود التحضير الخاصة بك','Build your own preparation checklist']
};
const requirementConditions={
 hasOccupation:['هل توجد مهنة تحتاج إلى إثبات؟','Is there an occupation to prove?'],
 residesAbroad:['هل يقيم صاحب المعاملة خارج فلسطين؟','Does the applicant reside abroad?'],
 birthDateIncomplete:['هل تاريخ الميلاد غير مكتمل في الهوية؟','Is the birth date on the ID incomplete?'],
 lossInside:['هل فُقد الجواز داخل البلد؟','Was the passport lost inside the country?'],
 lossAbroad:['هل فُقد الجواز خارج البلد؟','Was the passport lost abroad?']
};
const recoveryCategories=['id','passport','birth','family','deed','license','other'];
const readinessStatus={
 wallet:['متوفرة في المحفظة','In the wallet',''],
 physical:['متوفرة حسب تأكيدك','Available by your confirmation',''],
 not_found:['غير موجودة في المجموعة','Not found in the collection','gray'],
 missing:['مفقودة حسب تأكيدك','Confirmed missing','red'],
 expired:['منتهية الصلاحية','Expired','red'],
 date_conflict:['تنتهي في موعد المعاملة أو قبله','Expires by the planned date','red'],
 expiring:['قاربت على الانتهاء','Expiring soon','orange'],
 verify:['تحتاج إلى تحقق','Needs verification','orange'],
 not_applicable:['غير مطلوبة لهذه الحالة','Not applicable','gray'],
 task:['خطوة تحضير إرشادية','Suggested preparation step','gray']
};
function knowledgeRecord(id){
 const record=readinessKnowledge?.catalog.find(item=>item.id===id);
 const scopeRequirements=readinessKnowledge?.scopeRequirements?.[id];
 return record&&scopeRequirements?{...record,scopeRequirements}:record;
}
function relevantWallet(p){
 const permitted=collectionOptions().some(([id])=>id===p.collection);
 const suitable=p.applicant==='self'
  ?p.collection==='personal'||p.group==='property'&&state.collections.some(c=>c.id===p.collection&&c.kind==='land')
  :p.ownerConfirmed&&state.family&&state.collections.some(c=>c.id===p.collection&&c.kind==='family');
 const walletAllowed=Boolean(p.compare&&permitted&&suitable);
 return {walletAllowed,docs:walletAllowed?state.docs.filter(d=>d.collection===p.collection):[]};
}
const readinessToday=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function enrichedReadiness(p){
 const {walletAllowed,docs}=relevantWallet(p);
 return {...readinessEngine.evaluateReadiness({...p,walletAllowed},docs,readinessToday()),walletAllowed};
}
function preparationItems(record,p){
 const officialDocs=readinessEngine.scopedField(record,'documents',p.jurisdiction)||[];
 const rows=officialDocs.map(r=>{
  const answer=r.when==='minor'?p.applicant==='minor'?'yes':p.applicant==='family'?'unknown':'no':
   ['lossInside','lossAbroad'].includes(r.when)?!p.lossLocation||p.lossLocation==='unknown'?'unknown':
     (r.when==='lossInside')===(p.lossLocation==='inside')?'yes':'no':
   r.when?(p[r.when]||'unknown'):'yes';
  return {...r,kind:'official',applicability:answer};
 });
 if(record.id==='PASS-002')rows.push({id:'current-passport-validity',kind:'advisory',applicability:'yes',category:'passport',
  label:['راجع صلاحية الجواز الحالي قبل السفر','Check current passport validity before travel']});
 if(record.group==='recovery'){
  for(const category of p.affected||[]){
   rows.push({id:'recovery-'+category,kind:'guidance',applicability:'yes',category,label:[
    'احصر ما تبقّى من نسخ ووثائق مساندة لـ '+cat(category)[0],
    'Inventory remaining copies and supporting records for '+cat(category)[1]
   ]});
  }
  if(record.id==='EXC-005')rows.push({id:'compare-dates',kind:'guidance',applicability:'yes',label:[
   'راجع الحقل المختلف مع الجهتين المصدرتين للوثيقتين',
   'Review the conflicting field with both issuing authorities'
  ]});
  if(record.id==='EXC-006')rows.push({id:'family-scope',kind:'guidance',applicability:'yes',label:[
   'استفسر من جهة الاختصاص عمّن يجوز له متابعة معاملة فرد العائلة',
   'Ask the authority who may act for the family member'
  ]});
 }
 rows.push({id:'confirm-scope',kind:'guidance',applicability:'yes',official:true,label:[
  'أكّد انطباق الإجراء والوثائق الأصلية والرسوم لدى الجهة المختصة',
  'Confirm applicability, required originals and fees with the responsible authority'
 ]});
 return rows;
}
function catalogSources(record,jurisdiction){
 const scoped=record.scopeRequirements?.[jurisdiction];
 const source=scoped?{url:scoped.source,title:scoped.title,checkedAt:scoped.checkedAt,jurisdiction}:record.source;
 return `<div class="readiness-sources">
  ${official(source.url,pair(source.title))}
  <span class="muted small">${T('نطاق المرجع','Source scope')}: ${pair(jurisdictionLabels[source.jurisdiction]||jurisdictionLabels.unknown)} · ${T('تاريخ المراجعة','Checked')} ${fmt(source.checkedAt)}</span>
 </div>`;
}
function readinessGuide(record,jurisdiction){
 const details=readinessKnowledge?.guidance?.[record.id]?.[jurisdiction];
 if(!details)return '';
 const fields=[['authority','الجهة المختصة','Responsible authority'],['location','مكان التقديم أو الاستفسار','Filing or inquiries location'],
  ['contact','التواصل الرسمي','Official contact']];
 const rows=fields.flatMap(([id,ar,en])=>{
  if(!details[id]||readinessEngine.scopedField(record,id,jurisdiction))return [];
  const {text,sources}=details[id];
  const citations=sources.filter(source=>validSource(source.url));
  return citations.length?[`<div><dt>${T(ar,en)}</dt><dd>${esc(pair(text))}
   ${citations.map(source=>official(esc(source.url),pair(source.title))).join(' ')}</dd></div>`]:[];
 });
 return rows.length?`<dl class="readiness-facts">${rows.join('')}</dl>`:'';
}
function governmentInfo(record,jurisdiction){
 const get=field=>readinessEngine.scopedField(record,field,jurisdiction);
 const fee=get('fee');
 const details=[['authority','الجهة المختصة','Responsible authority'],['location','مكان تقديم المعاملة','Application location'],
  ['eligibility','الأهلية','Eligibility'],['steps','الخطوات الرسمية','Official steps'],['duration','مدة الإنجاز','Processing time'],
  ['application','طريقة التقديم','How to apply'],['online','التقديم الإلكتروني','Online application'],['alternatives','البدائل الرسمية','Official alternatives']];
 return `<details class="panel readiness-expand">
 <summary>${T('معلومات المعاملة الرسمية','Official transaction information')}</summary>
 <dl class="readiness-facts">${details.flatMap(([id,ar,en])=>get(id)?[`<div><dt>${T(ar,en)}</dt><dd>${esc(pair(get(id)))}</dd></div>`]:[]).join('')}
 ${get('documents')?.length?`<div><dt>${T('الوثائق المذكورة في المرجع','Documents listed in the reference')}</dt><dd><ul>${get('documents').map(r=>`<li>${esc(pair(r.label))}${r.when?T(' (بحسب الحالة)',' (if applicable)'):''}</li>`).join('')}</ul></dd></div>`:''}
 <div><dt>${T('الرسوم الرسمية','Official fee')}</dt><dd>${fee?String(fee.amount)+' '+T('دينار أردني','JOD'):T('غير مؤكدة لهذا النطاق','Unconfirmed for this jurisdiction')}</dd></div></dl>
 ${readinessGuide(record,jurisdiction)}
 <p class="small muted">${T('تحقّق من استمرار الخدمة وشروطها قبل التقديم.','Confirm that the service and its requirements still apply before proceeding.')}</p></details>`;
}
function recordForm(record,saved){
 const p=saved||{};
 const jurisdictions=Object.entries(jurisdictionLabels).filter(([id])=>id!=='unknown').map(([id,label])=>[id,pair(label)]);
 const answers=[['unknown',T('غير متأكد','Not sure')],['yes',T('نعم','Yes')],['no',T('لا','No')]];
 const conditions=new Set((record.fields.documents.value||[]).map(r=>r.when));
 const conditional=Object.entries(requirementConditions).filter(([id])=>conditions.has(id)&&!['lossInside','lossAbroad'].includes(id)).map(([id,label])=>
  field(pair(label),select(id,answers,p[id]||'unknown'),'')).join('');
 let recovery='';
 if(record.group==='recovery'){
  recovery=`<fieldset class="recovery-fields"><legend>${T('الوثائق المعنية','Affected documents')}</legend>
   ${recoveryCategories.map(id=>`<label class="check"><input name="affected" type="checkbox" value="${id}" ${p.affected?.includes(id)?'checked':''}>${T(cat(id)[0],cat(id)[1])}</label>`).join('')}</fieldset>
   ${field(T('ما النسخ المساندة المتاحة؟ (اختياري)','Which supporting copies are available? (optional)'),select('copies',[['unknown',T('غير متأكد','Not sure')],['yes',T('لدي نسخ','I have copies')],['no',T('لا أملك نسخًا','I have no copies')]],p.copies||'unknown'))}
   ${record.id==='EXC-005'?`<p class="small muted">${T('يمكنك مقارنة تاريخين يدويًا. يُحفظ وجود الاختلاف فقط.','Compare two dates manually. Only the mismatch flag is saved.')}</p><div class="form-grid">
   ${field(T('التاريخ في الوثيقة الأولى','Date in the first document'),input('conflictA','','date'))}
   ${field(T('التاريخ في الوثيقة الثانية','Date in the second document'),input('conflictB','','date'))}</div>`:''}`;
 }
 return `<section class="panel readiness-record-form"><h2>${esc(pair(record.title))}</h2>
 <p class="muted small">${record.status==='verified'?T('تتغير المتطلبات حسب مكان تقديم المعاملة.','Requirements depend on where you apply.'):T('مسار تحضير إرشادي. المتطلبات الكاملة غير مؤكدة.','Guided preparation. Full requirements are unconfirmed.')}</p>
 ${form('readiness-record',`<div class="form-grid spaced">
 ${field(T('مكان تقديم المعاملة','Where will you apply?'),select('jurisdiction',[['',T('اختر مكان التقديم','Select a jurisdiction')],...jurisdictions],p.jurisdiction||'','required data-select="readiness-jurisdiction"'))}
 ${field(T('صاحب المعاملة','Applicant'),select('applicant',[['self',T('أنا','Myself')],['family',T('فرد من العائلة','Family member')],['minor',T('طفل أو قاصر','Child or minor')]],p.applicant||'self','data-select="readiness-applicant"'))}
 <div id="readiness-mission" ${p.jurisdiction==='abroad'?'':'hidden'}>${field(T('الدولة أو البعثة (اختياري)','Country or mission (optional)'),input('mission',p.mission,'text','maxlength="80"'))}</div>
 ${['PASS-001','PASS-002','PASS-003'].includes(record.id)?field(T('موعد السفر إن وجد','Travel date if known'),input('date',p.date,'date')):''}
 <div id="readiness-conditionals" class="field full form-grid" ${p.jurisdiction==='gaza'?'':'hidden'}>
 ${conditional}
 ${conditions.has('lossInside')?field(T('مكان فقدان الجواز','Where was it lost?'),select('lossLocation',[['unknown',T('غير محدد','Not specified')],['inside',T('داخل البلد','Inside the country')],['abroad',T('خارج البلد','Abroad')]],p.lossLocation||'unknown')):''}
 </div>
 ${field(T('مجموعة الوثائق للمقارنة','Document collection for comparison'),select('collection',collectionOptions(),p.collection||'personal','data-select="readiness-collection"'),true)}
 </div><label id="readiness-owner-confirmed" class="check spaced" ${!p.applicant||p.applicant==='self'?'hidden':''}>
 <input type="checkbox" name="ownerConfirmed" ${p.ownerConfirmed?'checked':''}>
 ${T('أؤكد أن الوثائق في المجموعة المختارة تخص صاحب المعاملة ولدي الإذن بمراجعتها.','I confirm that the selected collection belongs to the applicant and I have permission to review it.')}</label>
 <div id="readiness-official-preview" class="spaced">${p.jurisdiction?governmentInfo(record,p.jurisdiction):''}</div>${recovery}<label class="check spaced"><input name="compare" type="checkbox" ${p.compare?'checked':''}>${T('اسمح بمقارنة بيانات المجموعة لهذا الفحص فقط.','Allow wallet metadata comparison for this check only.')}</label>`,T('افحص الجاهزية','Check readiness'),'list',attr('data-record',record.id)+attr('data-id',p.id||''))}
 </section>`;
}
function recordResults(p,preview){
 const data=enrichedReadiness(p);
 const pending=data.rows.find(r=>['date_conflict','expired'].includes(r.status))||data.rows.find(r=>!r.complete&&r.applicability!=='no'&&r.kind==='official')||data.rows.find(r=>!r.complete&&r.applicability!=='no');
 const statusToken=r=>readinessStatus[r.status];
 const labels=[T('المتوفر','Available'),T('المطلوب استكماله','To complete'),T('يحتاج إلى مراجعة','Needs review')];
 const groups=[
  data.rows.filter(r=>r.complete||['wallet','physical'].includes(r.status)),
  data.rows.filter(r=>!r.complete&&['missing','not_found','task'].includes(r.status)),
  data.rows.filter(r=>!r.complete&&!['wallet','physical','missing','not_found','task','not_applicable'].includes(r.status))
 ];
 const row=r=>{
  const [ar,en,tone]=statusToken(r);
  const manual=p.confirmations?.[r.id]||'';
  const allowManual=r.kind==='official';
  const canCheck=!allowManual||['wallet','expiring'].includes(r.status);
  return `<div class="readiness-item"><div>
   <strong>${esc(pair(r.label))}</strong> ${badge(T(ar,en),tone)}
   ${r.applicability==='unknown'?badge(T('شرط الانطباق غير مؤكّد','Applicability unconfirmed'),'orange'):''}
   ${r.document?.expiry?`<p class="small muted">${T('انتهاء الصلاحية','Recorded expiry')} · ${fmt(r.document.expiry)}
    ${r.daysBeforePlan>0?` · ${r.daysBeforePlan} ${T('يوم قبل الموعد','days before the planned date')}`:''}</p>`:''}
   ${r.document?`<p class="small">${link(docPath(r.document),T('عرض الوثيقة','View document'),'eye','ghost')}</p>`:''}
   ${r.kind==='official'&&r.category&&r.owner!=='supporter'&&data.walletAllowed&&r.status==='not_found'?
    btn('add-missing',T('أضف وثيقة','Add a document'),'plus','ghost',r.category+'|'+p.collection):''}
   </div><div class="readiness-item-actions no-print">
   ${allowManual?`<label class="sr-only" for="confirm-${r.id}">${esc(pair(r.label))} · ${T('التوفر','Availability')}</label>${select('confirmation',[
    ['',T('تأكيد التوفر…','Confirm availability…')],['available',T('متوفر لدي خارج المحفظة','I have it outside the wallet')],['missing',T('مفقودة','I do not have it')]
   ],manual,`id="confirm-${r.id}" data-select="readiness-confirm" data-plan="${esc(p.id)}" data-item="${esc(r.id)}"`)}`:''}
   ${canCheck?`<label class="check"><input type="checkbox" data-check="${esc(r.id)}" data-plan="${esc(p.id)}" ${p.done.includes(r.id)?'checked':''}>${T('تمت المراجعة','Reviewed')}</label>`:''}
   </div></div>`;
 };
 return `<div class="readiness-result">
 <section class="panel"><div class="heading"><div><h2>${esc(titleOf(p))}</h2><p class="muted small">${pair(jurisdictionLabels[p.jurisdiction]||jurisdictionLabels.unknown)}${p.mission?' · '+esc(p.mission):''}</p></div>${badge(T('نتيجة تحضير أولية','Provisional preparation'),'orange')}</div>
 ${data.percent===null?`<p class="muted">${T('لا توجد متطلبات رسمية مؤكدة تكفي لحساب نسبة في هذا النطاق.','There are not enough verified requirements to calculate a score for this jurisdiction.')}</p>`:
 `<div class="row"><strong>${data.percent}%</strong><div class="grow">${progress(data.percent)}</div><span>${data.completed}/${data.total}</span></div><p class="small muted">${data.remaining} ${T('متطلبات مؤكدة متبقية؛ قد توجد شروط إضافية.','verified requirements remaining; additional conditions may apply.')}</p>`}
 ${data.walletAllowed?'':`<p class="small muted">${T('لم تُستخدم بيانات المحفظة. فعّل الإذن واختر مجموعة صاحب المعاملة للمقارنة.','Wallet data was not used. Grant permission and select the applicant’s collection to compare.')}</p>`}
 ${p.date?`<p class="small muted">${T('الموعد المسجّل','Recorded date')} · ${fmt(p.date)} · ${diff(p.date)<0?T('مضى الموعد','Date has passed'):diff(p.date)===0?T('اليوم','Today'):`${diff(p.date)} ${T('يوم متبقٍ','days remaining')}`}</p>`:''}
 ${p.conflict?`<p class="banner warn">${T('التاريخان اللذان أدخلتهما مختلفان. راجع الجهتين المصدرتين للتأكد، ولا يُحسم أيهما صحيح هنا.','The two dates you entered differ. Ask the issuing authorities to review them. ATHAR cannot establish which is correct.')}</p>`:''}
 ${p.copies==='no'?`<p class="small muted">${T('ذكرت أنه لا توجد نسخ مساندة. اسأل الجهة عن الخيارات قبل الاعتماد على أي بديل.','You reported no supporting copies. Ask the authority about options before relying on an alternative.')}</p>`:''}
 </section>
 ${groups.map((g,i)=>g.length?`<section class="panel readiness-group"><h3>${labels[i]}</h3>${g.map(row).join('')}</section>`:'').join('')}
 ${data.rows.some(r=>r.status==='not_applicable')?`<details class="panel readiness-expand"><summary>${T('غير مطلوبة لهذه الحالة','Not applicable to this case')}</summary><ul>${data.rows.filter(r=>r.status==='not_applicable').map(r=>`<li>${esc(pair(r.label))}</li>`).join('')}</ul></details>`:''}
 ${p.group==='recovery'&&p.affected.length?`<section class="panel"><h3>${T('معاملات مرتبطة','Related transactions')}</h3>
 <div class="actions">${p.affected.flatMap(category=>{
  const id={id:'ID-002',passport:'PASS-003',birth:'CIV-002',deed:'LAND-002',license:'VEH-003'}[category];
  const related=knowledgeRecord(id);
  return related?[link('/readiness?record='+id,T('راجع خيارات '+cat(category)[0],'Review options for '+cat(category)[1]),'file','secondary')]:[];
 }).join('')}</div></section>`:''}
 ${governmentInfo(p.research,p.jurisdiction)}
 <section class="panel"><h3>${T('المصادر الرسمية','Official sources')}</h3>${catalogSources(p.research,p.jurisdiction)}</section>
 <section class="panel readiness-next"><h3>${T('الخطوة التالية','Next step')}</h3>
 <p>${pending?esc(pair(pending.label)):T('أكّد التفاصيل مع الجهة المختصة قبل تقديم الطلب.','Confirm details with the responsible authority before applying.')}</p>
 <p class="small muted">${T('هذه النتيجة للتحضير فقط ولا تعني قبول المعاملة رسميًا.','This is a preparation result and does not represent official approval.')}</p>
 <div class="actions spaced no-print">
 ${preview?btn('save-plan',T('حفظ خطة التحضير','Save preparation plan'),'check'):
 link(planPath(p)+'&edit=1',T('تعديل الخطة','Edit plan'),'edit','secondary')}
 ${link('/assistant?record='+encodeURIComponent(p.record)+(preview?'':'&plan='+encodeURIComponent(p.id))+'&jurisdiction='+encodeURIComponent(p.jurisdiction),T('استفسر من أثر','Ask ATHAR'),'spark','secondary')}
 ${btn('print',T('اطبع الملخص','Print summary'),'','ghost')}
 ${preview?'':btn('review-plan',state.review.includes(p.id)?T('إلغاء تذكير المراجعة','Remove reminder'):T('ذكّرني بمراجعتها','Remind me'),'bell','ghost',p.id)}
 ${preview?'':btn('confirm-plan-delete',T('حذف','Delete'),'trash','ghost',p.id)}
 </div></section></div>`;
}
let readinessEngine;
Promise.all([
 fetch('/readiness-knowledge.json').then(res=>{if(!res.ok)throw Error();return res.json();}),
 import('/readiness-engine.js')
]).then(([knowledge,engine])=>{readinessKnowledge=knowledge;readinessEngine=engine;})
 .catch(()=>{readinessLoadFailed=true;})
 .then(()=>{if(page==='/readiness')render();else if(page==='/assistant'&&!chatting)updateChat();});
function readiness(){
 const saved=state.plans.find(p=>p.id===query.get('plan'));
 const preview=query.has('preview')?draft:null;
 const requested=query.get('goal');
 const service=findService(saved?.service||query.get('service'));
 const selected=saved?.goal||(requested==='service'&&!service?null:Object.hasOwn(goals,requested)?requested:null);
 const choose='/readiness';
 const title=T('جهّز معاملتك','Prepare Your Documents');
 const description=T('تحقّق من جاهزية وثائقك قبل البدء بإجراءاتك.','Check that your documents are ready before you begin.');
 const active=saved||preview;
 const research=active?.research||knowledgeRecord(query.get('record'));
 if(research||query.has('record')){
  const header=head(title,description,link(choose,T('الخدمات والخطط','Services and plans'),'list','secondary'));
  if(!readinessEngine||!research)return header+empty(readinessLoadFailed||readinessEngine?
   T('تعذّر تحميل تفاصيل الخدمة.','Service details are unavailable.'):
   T('جارٍ تحميل تفاصيل الخدمة…','Loading service details…'),'','list');
  if(active&&!query.has('edit'))return header+stepper(3)+recordResults(active,!!preview);
  return header+stepper(2)+recordForm(research,active||{jurisdiction:['gaza','west_bank','abroad'].includes(query.get('jurisdiction'))?query.get('jurisdiction'):''});
 }
 if((saved||preview)&&!query.has('edit')){
  return head(title,description,link(choose,T('الخدمات والخطط','Services and plans'),'list','secondary'))+stepper(3)+checklist(saved||preview,!!preview);
 }
 if(selected){
  const back=selected==='travel'?choose+'?category=travel':choose;
  return head(title,description,link(back,T('العودة إلى الخدمات','Back to services'),'','secondary'))+stepper(2)
   +`<div class="readiness-details"><div id="readiness-service-details">${serviceDetails(selected,service)}</div>${planForm(selected,saved||null,service?.[0])}</div>`;
 }
 const plans=section(T('خطط التحضير المحفوظة','Saved preparation plans'),`<div class="panel">${state.plans.length?state.plans.map(readinessSavedRow).join(''):empty(T('ستظهر هنا خطط التحضير التي تحفظها.','Your saved plans appear here.'),'','list')}</div>`);
 return head(title,description,link('#saved-plans',T('الخطط المحفوظة','Saved plans'),'list','secondary'))+stepper(1)+section(T('ما الخدمة التي ترغب في التحضير لها؟','Which service would you like to prepare for?'),
  `<div class="toolbar">${search('service',serviceSearch,T('ابحث عن خدمة أو معاملة…','Search for a service…'))}</div>
   ${serviceFilter!=='all'?link('/readiness',T('جميع فئات الخدمات','All service categories'),'','secondary'):''}
   <div id="service-results">${serviceResults()}</div>`)+`<div id="saved-plans">${plans}</div>`;
}
function readinessSavedRow(p){
 const {done,total,completion}=planProgress(p);
 const verified=p.research&&readinessEngine?enrichedReadiness(p):null;
 const label=verified?.percent===null?T('قائمة إرشادية','Guided checklist'):
  completion+'% · '+(total===done?T('تمت المراجعة','Reviewed'):T('قيد التحضير','In preparation'));
 return `<a class="list-row" href="${planPath(p)}">${tile(goals[p.goal][2])}<span class="grow">
 <strong>${esc(titleOf(p))}</strong><span class="muted small">${fmt(new Date(p.updated||p.created).toISOString().slice(0,10))} · ${done}/${total} · ${esc(label)}</span>
 </span>${badge(T('متابعة','Continue'))}</a>`;
}
function serviceResults(){
 if(!readinessKnowledge)return readinessLoadFailed?legacyServiceResults():empty(T('جارٍ تحميل الخدمات…','Loading services…'),'','list');
 const q=serviceSearch.trim().toLowerCase();
 if(!q&&serviceFilter==='all')return `<div class="grid readiness-services">${Object.entries(recordGroupLabels).map(([id,[ar,en,icon]])=>
  `<a class="option readiness-service" href="/readiness?category=${id}">${tile(icon)}<div><h3>${T(ar,en)}</h3><p class="small muted">${pair(recordGroupDescriptions[id])}</p></div></a>`).join('')}</div>`;
 const cards=readinessKnowledge.catalog.map(r=>({group:r.group,name:pair(r.title),search:[...r.title,...r.aliases].join(' '),href:'/readiness?record='+r.id}));
 cards.push({group:'travel',name:goalsName('travel'),search:'سفر travel',href:'/readiness?goal=travel'},
  {group:'other',name:goalsName('custom'),search:'مخصصة custom',href:'/readiness?goal=custom'});
 const results=cards.filter(c=>(serviceFilter==='all'||serviceFilter===c.group||serviceFilter==='personal'&&['identity','passport'].includes(c.group))
  &&(c.search+' '+recordGroupLabels[c.group].slice(0,2).join(' ')).toLowerCase().includes(q));
 return results.length?`<div class="grid readiness-services">${results.map(c=>`<a class="option readiness-service" href="${c.href}">
 ${tile(recordGroupLabels[c.group][2])}<h3>${esc(c.name)}</h3></a>`).join('')}</div>`:
 empty(T('لا توجد خدمات مطابقة للبحث.','No services match your search.'),'','search');
}
function legacyServiceResults(){
 const q=serviceSearch.trim().toLowerCase();
 const cards=services.filter(s=>s[0]!=='other').map(s=>({
  group:serviceGroupById[s[0]], name:T(s[1],s[2]), note:T(s[6],s[7]), icon:s[5],
  href:s[0]==='property'?'/readiness?goal=land':servicePath(s[0])
 }));
 for(const [goal,group] of [['travel','travel'],['family','civil'],['custom','other']]){
  const v=goals[goal];
  cards.push({group,name:goalsName(goal),note:T(v[3],v[4]),icon:v[2],href:'/readiness?goal='+goal});
 }
 const results=cards.filter(c=>(serviceFilter==='all'||serviceFilter===c.group)
  &&[c.name,c.note,pair(serviceGroups[c.group])].join(' ').toLowerCase().includes(q));
 return results.length?`<div class="grid readiness-services">${results.map(c=>`<a class="option readiness-service" href="${c.href}">
 ${tile(c.icon)}<div><p class="muted small">${pair(serviceGroups[c.group])}</p><h3>${esc(c.name)}</h3><p class="muted small">${esc(c.note)}</p></div></a>`).join('')}</div>`:empty(T('لا توجد خدمات مطابقة للبحث.','No services match your search.'),'','search');
}
function notices(documents=attention(),plans=state.plans){
 const result=documents.map(d=>({id:'expiry-'+d.id+'-'+d.expiry,title:pair(d.title),text:(diff(d.expiry)<0?T('انتهت في','Expired on'):T('تنتهي في','Expires on'))+' '+fmt(d.expiry),path:docPath(d),icon:'clock'}));
 for(const p of plans){
  if(percent(p)<100) result.push({id:'incomplete-'+p.id,title:titleOf(p),text:T('في بنود لسه تحتاج مراجعة.','Some items still need review.'),path:planPath(p),icon:'list'});
  if((p.goal==='travel'||p.group==='passport')&&diff(p.date)>=0&&diff(p.date)<=45) result.push({id:'travel-'+p.id+'-'+p.date,title:titleOf(p),text:T('موعد السفر','Travel date')+' · '+fmt(p.date),path:planPath(p),icon:'plane'});
  if(state.review.includes(p.id)) result.push({id:'review-'+p.id,title:titleOf(p),text:T('طلبت تذكيرًا لمراجعة هذه الخطة.','You requested a reminder to review this plan.'),path:planPath(p),icon:'bell'});
 }
 return result;
}
function notifications(){
 const list=notices();
 return head(T('التذكيرات','Reminders'),T('راجع المواعيد والمهام التي تحتاج انتباهك.','Review dates and tasks that need your attention.'),list.some(n=>!state.read.includes(n.id))?btn('read-all',T('علّم الكل كمقروء','Mark all as read'),'check','secondary'):'')
 +`<p class="banner">${T('تظهر التذكيرات عند فتح أثَر. إشعارات الدفع غير مفعّلة في النسخة التجريبية.','Reminders appear when you open ATHAR. Push notifications are disabled in the demo.')}</p><div class="panel">${list.length?list.map(n=>`<div class="list-row">${tile(n.icon,state.read.includes(n.id)?'':'orange')}<div class="grow"><strong>${esc(n.title)}</strong><span class="muted small">${esc(n.text)}</span></div>${state.read.includes(n.id)?badge(T('مقروء','Read'),'gray'):badge(T('جديد','New'),'orange')}${btn('open-notice',T('فتح','Open'),'','secondary',n.id)}${state.read.includes(n.id)?'':iconBtn('read-notice',T('علّم كمقروء','Mark as read'),'check',n.id)}</div>`).join(''):empty(T('ما في تذكيرات حاليًا.','No reminders right now.'),'','bell')}</div>`;
}
const prompts=[
 ['فقدت هويتي','I lost my identity card','id'],
 ['أريد تجديد جواز سفري','I want to renew my passport','globe'],
 ['ما الوثائق الناقصة لدي؟','Which documents am I missing?','folder'],
 ['أريد استعادة وثائقي المفقودة','I lost all my documents','shield'],
 ['ساعدني في تجهيز معاملتي','Help me prepare for a transaction','list'],
 ['تحقق من جاهزيتي','Check my readiness','check']
];
const reportActions={
 expiry:['الوثائق القريبة من الانتهاء','Expiring documents','clock'],
 reminders:['عرض تذكيراتي','View my reminders','bell'],
 plans:['خططي غير المكتملة','My incomplete plans','list']
};
const chatLink=(href,ar,en,icon)=>[href,T(ar,en),icon];
const walletAction=()=>chatLink('/documents','افتح محفظة الوثائق','Open document wallet','folder');
const reminderAction=()=>chatLink('/notifications','عرض التذكيرات','View reminders','bell');
const assistantPreparationScopes=['gaza','west_bank','abroad'];
function assistantReadinessId(route){
 if(typeof route?.readinessId!=='string')return '';
 const record=knowledgeRecord(route.readinessId);
 if(!record||record.base!==route.service||route.pending)return '';
 if(assistantPreparationScopes.includes(route.jurisdiction)&&record.jurisdiction===route.jurisdiction)return record.id;
 if(route.readinessMode==='scoped'&&record.scopeRequirements?.[route.jurisdiction]?.status==='verified')return record.id;
 if(route.readinessMode!=='guided')return '';
 const general=record.group==='recovery'||assistantPreparationScopes.includes(route.jurisdiction)&&record.jurisdiction==='unknown';
 const passport=record.group==='passport'&&route.jurisdiction==='west_bank'&&route.record===record.id;
 return general||passport?record.id:'';
}
function assistantReadinessPath(route){
 const id=assistantReadinessId(route);
 const scope=assistantPreparationScopes.includes(route?.jurisdiction)?'&jurisdiction='+route.jurisdiction:'';
 return id?'/readiness?record='+encodeURIComponent(id)+scope:'/readiness';
}
function assistantJurisdictionLabel(scope){
 if(scope==='east_jerusalem')return T('القدس الشرقية','East Jerusalem');
 if(scope==='general_legal')return T('قانون عام','General law');
 return assistantPreparationScopes.includes(scope)?pair(jurisdictionLabels[scope]):'';
}
function readinessAction(route){
 return chatLink(assistantReadinessPath(route),'جهّز معاملتك','Prepare your documents','list');
}

let factsEngine;
let aiPriorities=new WeakMap();
const normalizeTarget=value=>String(value||'').normalize('NFKD').toLowerCase()
 .replace(/\p{Mark}|ـ/gu,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي')
 .replace(/[^\p{Letter}\p{Number}]+/gu,' ').trim()
 .replace(/(?:^| )(?:ال)?اردن(?= |$)|\bjordan\b/g,' jordan ').trim();
const localizedValues=v=>Array.isArray(v)?v:[v];
function matchesTarget(value,target){
 const key=normalizeTarget(target);
 return !!key&&localizedValues(value).some(v=>{
  const name=normalizeTarget(v);
  return name===key||(' '+name+' ').includes(' '+key+' ');
 });
}
function assistantScope(){
 if(!state.walletChat)return null;
 const family=new Set(state.collections.filter(c=>c.kind==='family').map(c=>c.id));
 return {
  plans:state.plans.filter(p=>p.goal!=='family'&&!family.has(p.collection)&&(!p.research||p.applicant==='self')),
  docs:state.docs.filter(d=>!family.has(d.collection))
 };
}
function resolveAssistantPlan(route,plans){
 const record=assistantReadinessId(route);
 const exact=route.readinessPlan&&plans.find(p=>p.id===route.readinessPlan&&p.record===(record||route.record)&&p.jurisdiction===route.jurisdiction);
 if(exact)return [exact];
 if(route.record&&!record)return [];
 if(record)plans=plans.filter(p=>p.record===record);
 if(route.service!=='travel'&&[...assistantPreparationScopes,'east_jerusalem'].includes(route.jurisdiction))plans=plans.filter(p=>p.jurisdiction===route.jurisdiction);
 const scoped=route.planDate?plans.filter(p=>p.date===route.planDate):plans;
 const candidates=route.service&&route.service!=='none'
  ?scoped.filter(p=>p.service===route.service||p.goal===route.service)
  :scoped;
 if(route.target){
  return candidates.filter(p=>matchesTarget(p.destination,route.target)||matchesTarget(p.title,route.target)||matchesTarget(titleOf(p),route.target));
 }
 const incomplete=candidates.filter(p=>percent(p)<100);
 return incomplete.length?incomplete:candidates;
}
function collectPlanAnalysis(route,scope){
 const plans=resolveAssistantPlan(route,scope.plans);
 if(plans.length!==1||!factsEngine)return {plans};
 const plan=plans[0];
 if(plan.research&&!readinessEngine)return {plans,waiting:true};
 if(plan.research){
  const prepared=enrichedReadiness(plan);
  const applicable=prepared.rows.filter(r=>r.applicability!=='no');
  const today=readinessToday();
  const input={planDays:factsEngine.calendarDays(plan.date,today),rows:applicable.map(r=>({
   completed:r.complete,verification:r.status==='verify',
   document:prepared.walletAllowed&&Boolean(r.category)&&r.status!=='physical',
   expiryOffsets:r.document?.expiry?[factsEngine.calendarDays(r.document.expiry,today)]:[]
  }))};
  return {plans,plan,prepared,input,applicable};
 }
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const days=date=>factsEngine.calendarDays(date,today);
 const checklist=items(plan).map(item=>{
  const records=plan.compare&&item.category?scope.docs.filter(d=>d.category===item.category&&d.collection===plan.collection):[];
  return {item,records};
 });
 const input={planDays:days(plan.date),rows:checklist.map(({item,records})=>({
  completed:plan.done.includes(item.id),verification:Boolean(item.url),document:plan.compare&&Boolean(item.category),
  expiryOffsets:records.map(d=>days(d.expiry)).slice(0,12)
 }))};
 return {plans,plan,checklist,input,facts:factsEngine.preparationFacts(input)};
}
function planFindings(analysis,result){
 if(analysis.prepared){
  const {plan,prepared:{rows,remaining,total,percent},input,applicable}=analysis;
  const blocks=[{type:'text',text:titleOf(plan)+' · '+(percent===null?
   T('المتطلبات الرسمية غير مؤكدة في هذا النطاق.','Official requirements are unconfirmed for this jurisdiction.'):
   T('باقي '+remaining+' من '+total+' متطلبات مؤكدة ('+percent+'%).',remaining+' of '+total+' verified requirements remain ('+percent+'%).'))}];
  for(const [heading,list] of [
   [T('بنود تحتاج استكمالًا','Items to complete'),rows.filter(r=>!r.complete&&r.applicability!=='no')],
   [T('بنود مكتملة','Completed items'),rows.filter(r=>r.complete)]
  ]){
   if(!list.length)continue;
   blocks.push({type:'heading',text:heading},...list.map(r=>({type:'bullet',text:pair(r.label)+' · '+pair(readinessStatus[r.status].slice(0,2))})));
  }
  const ai=aiPriorities.get(result);
  const validAI=state.walletChatAI&&ai?.fingerprint===JSON.stringify(input)?ai:null;
  const priorityStatus={expires_by_plan:'date_conflict',expired:'expired',expires_today:'expiring',date_unknown:'verify',missing:'not_found',official:'verify'};
  const preferred=priorityStatus[validAI?.priority];
  const next=(preferred&&applicable.find(r=>r.status===preferred&&!r.complete))||
   applicable.find(r=>['date_conflict','expired','missing'].includes(r.status))||applicable.find(r=>!r.complete);
  if(next)blocks.push({type:'text',text:T('ابدأ بمراجعة: ','Start by reviewing: ')+pair(next.label)});
  return {blocks,ai:validAI?.model,links:[chatLink(planPath(plan),'استكمل خطة التحضير','Continue preparation plan','list')]};
 }

 const {plan,checklist,input,facts}=analysis;
 const riskStates=['expired','expires_by_plan','expires_today','date_unknown','missing'];
 const statusText={
  expired:T('الوثائق المسجّلة منتهية الصلاحية','Recorded documents have expired'),
  expires_by_plan:T('لا توجد نسخة مسجّلة بصلاحية تمتد بعد الموعد','No recorded copy remains valid beyond the planned date'),
  expires_today:T('الصلاحية المسجّلة تنتهي اليوم','Recorded validity ends today'),
  date_unknown:T('لا يمكن تأكيد الصلاحية من التواريخ المسجّلة','Recorded dates do not establish validity'),
  missing:T('لا توجد وثيقة من هذا النوع في المجموعة المرتبطة بالخطة','No matching document is recorded in the plan collection')
 };
 const localPriority=facts.planDays!==null&&facts.planDays<0?'past_plan':
  riskStates.find(status=>facts.rows.some(r=>r.status===status))||
  ['official','checklist'].find(status=>facts.rows.some(r=>!r.completed&&r.status===status))||'none';
 const savedAI=aiPriorities.get(result);
 const ai=state.walletChat&&state.walletChatAI&&savedAI?.fingerprint===JSON.stringify(input)?savedAI:null;
 const priority=ai?.priority==='none'&&localPriority!=='none'?localPriority:ai?.priority||localPriority;
 const primary=priority==='past_plan'
  ?T('راجع موعد الخطة أولًا لأن التاريخ المسجّل قد مضى.','Review the planned date first because it has passed.')
  :riskStates.includes(priority)
   ?T('راجع هذه الوثيقة أولًا: ','Review this document first: ')+(()=>{const type=cat(checklist[facts.rows.findIndex(r=>r.status===priority)].item.category);return T(type[0],type[1]);})()
   :priority==='official'
    ?T('تحقّق من البند الرسمي غير المكتمل لدى الجهة المختصة.','Confirm the outstanding official check with the responsible authority.')
    :priority==='checklist'
     ?T('ابدأ بأول بند غير مكتمل في القائمة.','Start with the first unchecked item on the list.')
     :T('راجع الخطة وأكّد المتطلبات لدى الجهة المختصة.','Review the plan and confirm requirements with the responsible authority.');
 const blocks=[{type:'text',text:facts.remaining?
  T(titleOf(plan)+' — باقي '+facts.remaining+' من أصل '+facts.total+' بنود ('+facts.completion+'% مكتمل).',titleOf(plan)+' — '+facts.remaining+' of '+facts.total+' checklist items remain ('+facts.completion+'% complete).'):
  T(titleOf(plan)+' — كل البنود معلّمة كمكتملة ('+facts.completion+'%).',titleOf(plan)+' — all checklist items are marked complete ('+facts.completion+'%).')}];
 const add=(text,type='text')=>blocks.push({type,text});
 if(plan.date&&facts.planDays!==null){
  const d=facts.planDays;
  const distance=d===0?T('اليوم','today'):d>0?T('باقي '+d+' يوم','in '+d+' days'):T('مضى عليه '+(-d)+' يوم',(-d)+' days ago');
  add(T('الموعد المسجّل: ','Recorded date: ')+fmt(plan.date)+' · '+distance);
 }
 for(const [completed,title] of [[false,T('بنود غير مكتملة','Unchecked checklist items')],[true,T('بنود مكتملة','Completed checklist items')]]){
  const rows=facts.rows.flatMap((r,i)=>r.completed===completed?[pair(checklist[i].item.label)+(r.status==='official'&&!completed?' · '+T('تحقّق رسميًا','Confirm with the authority'):'')]:[]);
  if(rows.length){add(title,'heading');rows.forEach(row=>add(row,'bullet'));}
 }
 const risks=facts.rows.flatMap((r,i)=>{
  if(!riskStates.includes(r.status))return [];
  const {item,records}=checklist[i];
  const dated=records.filter(d=>d.expiry).map(d=>fmt(d.expiry));
  const offsets=input.rows[i].expiryOffsets.filter(d=>d!==null);
  const gap=facts.planDays!==null&&offsets.length?facts.planDays-Math.max(...offsets):null;
  const before=gap!==null&&gap>=0&&r.status!=='date_unknown'
   ?gap===0?T(' · ينتهي في يوم الموعد',' · expires on the planned date'):T(' · أقرب نسخة للموعد تنتهي قبله بـ '+gap+' يوم',' · latest expiry is '+gap+' days before the planned date'):'';
  return [T(cat(item.category)[0],cat(item.category)[1])+' · '+statusText[r.status]+(dated.length?' · '+dated.join('، '):'')+before];
 });
 if(risks.length){
  add(T('وثائق غير مسجّلة أو تحتاج مراجعة','Missing wallet records or documents to review'),'heading');
  risks.forEach(r=>add(r,'bullet'));
 }
 add(T('الخطوة التالية','Next step'),'heading');add(primary);
 add(T('اكتمال القائمة أو تسجيل وثيقة لا يثبت قبولها رسميًا.','Completing the checklist or recording a document does not establish official acceptance.'));
 return {blocks,ai:ai?.model,links:[chatLink(planPath(plan),'استكمل خطة التحضير','Continue preparation plan','list')]};
}

// Wallet lookups run only in this browser, against the current consent setting.
function assistantReport(route,requiredCategories=[],result){
 const {intent,service,category,query}=route;
 const walletKind=intent==='wallet'||intent==='expiry';
 const plansKind=intent==='plans'||intent==='readiness';
 const action=walletKind?walletAction():plansKind?readinessAction(route):reminderAction();
 if(!(walletKind||plansKind||intent==='reminders'))return null;
 if(!state.walletChat)return {text:T('فعّل «الوصول إلى بيانات وثائقي» لعرض المعلومات المسموح بها هنا.','Turn on “Access my document data” to see the permitted information here.'),links:!plansKind||assistantReadinessId(route)?[action]:[]};
 const scope=assistantScope();
 const {docs,plans}=scope;
 if(intent==='readiness'||intent==='plans'&&route.target){
  const analysis=collectPlanAnalysis(route,scope);
  if(analysis.plan)return planFindings(analysis,result);
  if(analysis.waiting)return {text:T('افتح الخطة للاطّلاع على نتيجة فحص الجاهزية.','Open the plan to view its readiness results.'),links:[chatLink(planPath(analysis.plans[0]),'افتح الخطة','Open the plan','list')]};
  if(analysis.plans.length>1)return {text:T('وجدت أكثر من خطة مطابقة. حدّد الخطة من فضلك بذكر الوجهة أو الموعد أو اسم المعاملة.','More than one plan matches. Please specify the destination, date, or transaction name.'),links:analysis.plans.slice(0,2).map(p=>{const label=titleOf(p)+(p.date?' · '+fmt(p.date):'');return [planPath(p),label,'list'];})};
  if((route.target||route.record)&&!analysis.plans.length)return {text:T('لم أجد خطة محفوظة مطابقة للطلب. راجع الخطط المحفوظة أو أنشئ خطة لهذه المعاملة.','I found no saved plan matching your request. Review saved plans or start one for this transaction.'),links:[action]};
 }
 const links=[action];
 const lines=[];
 const docLine=d=>{
  const date=d.expiry?fmt(d.expiry):T('لا يوجد تاريخ انتهاء مسجّل','No expiry date recorded');
  const [ar,en]=validityInfo[validity(d)];
  lines.push(pair(d.title)+' · '+date+(d.expiry?' · '+T(ar,en):''));
  links.push(chatLink(docPath(d),'افتح الوثيقة: '+pair(d.title),'Open document: '+pair(d.title),'file'));
 };
 const planLine=p=>{
  const {done,total,completion}=planProgress(p);
  lines.push(titleOf(p)+' · '+completion+'% · '+done+'/'+total);
  links.push(chatLink(planPath(p),'استكمل خطة التحضير: '+titleOf(p),'Continue plan: '+titleOf(p),'list'));
 };
 if(walletKind){
  const name=query||route.target||'';
  const specific=Boolean(name)||(category&&category!=='none');
  docs.filter(d=>(!specific||(name?matchesTarget(d.title,name)&&(category==='none'||!category||d.category===category):d.category===category))
   &&(intent==='wallet'||(specific||diff(d.expiry)<=30)))
   .sort((a,b)=>diff(a.expiry)-diff(b.expiry)).slice(0,5).forEach(docLine);
 }else if(intent==='reminders'){
  const expiring=docs.filter(d=>diff(d.expiry)<=30).sort((a,b)=>a.expiry.localeCompare(b.expiry));
  for(const n of notices(expiring,plans).filter(n=>!state.read.includes(n.id)).slice(0,5)){
   lines.push(n.title+' · '+n.text);
   links.push(chatLink(n.path,'افتح: '+n.title,'Open: '+n.title,n.icon));
  }
 }else if(intent==='plans'){
  plans.filter(p=>percent(p)<100).slice(0,5).forEach(planLine);
 }else{
  const selected=service&&service!=='none'
   ?plans.find(p=>p.service===service||(service==='travel'&&p.goal==='travel'))
   :plans.find(p=>percent(p)<100);
  if(selected)planLine(selected);
  if(requiredCategories.length){
   for(const id of requiredCategories.filter(id=>Object.hasOwn(categories,id))){
    const matches=docs.filter(d=>d.category===id&&(!selected||d.collection===selected.collection));
    const summary=matches.some(d=>diff(d.expiry)>=0)
     ?T('موجودة في المحفظة','Recorded in wallet')
     :matches.length?T('النسخة المسجّلة منتهية','Recorded copy expired'):T('غير مسجّلة في المحفظة','Not recorded in wallet');
    lines.push(T(cat(id)[0],cat(id)[1])+' · '+summary);
   }
  }else if(selected){
   const outstanding=items(selected).filter(i=>!selected.done.includes(i.id));
   for(const i of outstanding.slice(0,5)){
    const records=i.category&&selected.compare?docs.filter(d=>d.collection===selected.collection&&d.category===i.category):[];
    const status=i.url?T('تحقق رسميًا','Check with the authority'):
     records.length&&records.every(d=>diff(d.expiry)<0)?T('وثيقة منتهية','Expired record'):
     records.length?T('موجودة في المحفظة','Recorded in wallet'):
     i.category&&selected.compare?T('غير مسجّلة في المحفظة','Not recorded in wallet'):T('تحتاج إلى تأكيد','Needs confirmation');
    lines.push(pair(i.label)+' · '+status);
   }
  }
 }
 const emptyText=intent==='readiness'
  ?T('لا توجد خطة محفوظة مطابقة، أو متطلبات موثّقة تكفي للمقارنة.','There is no matching saved plan or enough verified requirements for a comparison.')
  :T('لا توجد نتائج مطابقة في البيانات المسموح بها.','No matches were found in the permitted data.');
 return {text:lines.length?lines.join('\n')+(intent==='readiness'?'\n'+T('تطابق السجل لا يعني قبول الوثيقة رسميًا.','A matching record does not establish official acceptance.'):''):emptyText,links};
}
function chatActions(links){
 return links?.length?`<div class="actions chat-links">${links.slice(0,2).map(([href,title,icon])=>link(href,title,icon,'secondary')).join('')}</div>`:'';
}
function chatBlocks(blocks){
 let html='',list=[],last='',suggested=false;
 let labeledSuggestion=(blocks||[]).some(block=>block.type==='heading'&&block.kind==='suggestion');
 const flush=()=>{
  if(!list.length)return;
  const tag=last==='step'?'ol':'ul';
  html+='<'+tag+(suggested?' class="assistant-suggested-list"':'')+'>'+list.map(text=>'<li>'+esc(text)+'</li>').join('')+'</'+tag+'>';
  list=[];
 };
 for(const block of blocks||[]){
  if(typeof block?.text!=='string'||!block.text.trim())continue;
  const suggestion=block.kind==='suggestion';
  if(block.type!==last||suggestion!==suggested)flush();
  last=block.type;suggested=suggestion;
  if(suggested&&!labeledSuggestion){
   html+=`<p class="assistant-suggestion-label">${T('خطوة مقترحة','Suggested next step')}</p>`;
   labeledSuggestion=true;
  }
  if(last==='bullet'||last==='step'){list.push(block.text);continue;}
  const tone=last==='warning'?'assistant-warning':last==='notice'?'assistant-notice-block':last==='fee'?'assistant-fee':last==='answer'?'assistant-direct-answer':'';
  html+=last==='heading'?'<h3>'+esc(block.text)+'</h3>':
   `<p class="${tone}${suggested?' assistant-suggestion-block':''}">${esc(block.text)}</p>`;
 }
 flush();return html;
}
const validSource=url=>{
 try{
  const parsed=new URL(url);
  return parsed.protocol==='https:'&&!parsed.username&&!parsed.password&&!parsed.port&&
   (parsed.hostname.endsWith('.gov.ps')||parsed.hostname.endsWith('.pna.ps')||
    ['gov.ps','salfeet.plo.ps','eservices.mot.ps','gov.il','www.gov.il','moi.gov.jo','www.moi.gov.jo','mfa.gov.eg','www.mfa.gov.eg'].includes(parsed.hostname));
 }catch{return false;}
};
const sourceFieldLabels={
 documents:['الوثائق المطلوبة','Documents'],steps:['خطوات التقديم','Application steps'],fee:['الرسوم','Fees'],
 duration:['مدة الإنجاز','Processing time'],location:['مكان التقديم','Filing location'],online:['التقديم الإلكتروني','Online application'],
 eligibility:['الأهلية','Eligibility'],alternatives:['البدائل','Alternatives'],authority:['الجهة المختصة','Authority'],
 application:['طريقة التقديم','Application method'],contact:['التواصل','Contact']
};
function assistantSources(sources,index){
 const entries=Array.isArray(sources)?sources.filter(source=>source&&validSource(source.url)):[];
 if(!entries.length)return '';
 return `<details class="chat-references" data-source-reply="${index}"><summary>
  ${I('file')}<span>${T('المصادر الرسمية','Official sources')}</span><span class="assistant-source-count">${entries.length}</span></summary>
  <ul class="assistant-sources">${entries.map(source=>{
   const authority=typeof source.authority==='string'?source.authority:'';
   const rawTitle=typeof source.title==='string'&&source.title.trim()?source.title:authority||new URL(source.url).hostname;
   const title=authority&&rawTitle.startsWith(authority+' · ')?rawTitle.slice(authority.length+3):rawTitle;
   const date=typeof source.verifiedAt==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(source.verifiedAt)&&!Number.isNaN(Date.parse(source.verifiedAt))?source.verifiedAt:'';
   const chips=Array.isArray(source.fields)?[...new Set(source.fields.filter(id=>Object.hasOwn(sourceFieldLabels,id)))]:[];
   const origin=source.origin==='live'?T('مصدر من البحث المباشر','Live search source'):
    source.origin==='directory'?T('مرجع للتواصل','Official contact'):'';
   const scope=assistantJurisdictionLabel(source.scope);
   return `<li class="assistant-source"><a class="assistant-source-link" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">
    ${I('building')}<span><strong>${esc(title)}</strong>${authority&&title!==authority?`<small>${esc(authority)}</small>`:''}</span>${I('globe')}</a>
    ${date||origin||scope||chips.length?`<div class="assistant-source-meta">${origin?`<span>${origin}</span>`:''}
     ${scope?`<span>${scope}</span>`:''}
     ${date?`<span>${T('رُوجع في','Reviewed')} <time datetime="${date}">${fmt(date)}</time></span>`:''}
     ${chips.map(id=>`<span>${pair(sourceFieldLabels[id])}</span>`).join('')}</div>`:''}</li>`;
  }).join('')}</ul></details>`;
}
function assistantOptions(items){
 if(!Array.isArray(items))return [];
 const seen=new Set();
 return items.filter(option=>{
  if(typeof option?.label!=='string'||!option.label.trim()||typeof option.message!=='string'||!option.message.trim()||seen.has(option.message.trim()))return false;
  seen.add(option.message.trim());return true;
 });
}
function assistantSearchSuggestions(search){
 if(!Array.isArray(search?.suggestions))return '';
 const seen=new Set();
 const suggestions=[];
 for(const option of search.suggestions){
  if(suggestions.length===5||typeof option?.label!=='string'||!option.label.trim()||typeof option.url!=='string'||option.url.length>1800)continue;
  try{
   const url=new URL(option.url);
   if(url.protocol!=='https:'||!['www.google.com','google.com'].includes(url.hostname)||
    url.pathname!=='/search'||url.username||url.password||url.port||!url.searchParams.get('q')||seen.has(url.href))continue;
   seen.add(url.href);suggestions.push({label:option.label.trim(),url:url.href});
  }catch{/* Ignore malformed suggestion URLs. */}
 }
 return suggestions.length?`<aside class="assistant-search-suggestions" aria-label="${T('اقتراحات بحث Google','Google Search suggestions')}">
  <p>${I('search')} ${T('اقتراحات بحث Google','Google Search suggestions')}</p>
  <ul>${suggestions.map(option=>`<li><a class="btn secondary" href="${esc(option.url)}" target="_blank" rel="noopener noreferrer">${esc(option.label)}</a></li>`).join('')}</ul></aside>`:'';
}
function assistantServiceCard(card,route){
 if(!card||typeof card.title!=='string'||!card.title.trim())return '';
 const values=[
  [T('الجهة المختصة','Authority'),card.authority],
  [T('الرسوم','Fee'),card.fee&&String(card.fee.amount)+' '+(card.fee.currency==='JOD'?T('دينار أردني','JOD'):card.fee.currency)],
  [T('المدة','Processing time'),card.duration],[T('مكان التقديم','Where to apply'),card.location]
 ].filter(([,value])=>value);
 const scope=assistantJurisdictionLabel(card.jurisdiction);
 return `<div class="assistant-service-card">${tile('list')}<div class="grow"><h3>${esc(card.title)}</h3>
 ${scope?`<p class="small muted assistant-service-scope">${I('map')} ${esc(scope)}</p>`:''}
 ${values.length?`<dl>${values.map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`:''}
 ${assistantReadinessId(route)?link(assistantReadinessPath(route),T('جهّز معاملتك','Prepare this transaction'),'list','secondary'):''}</div></div>`;
}
function chatMessage(m,index,last){
 if(m.role==='user')return `<article class="chat-message is-user"><div class="bubble" dir="auto">${esc(m.text)}</div></article>`;
 const report=m.result&&!m.legacy?assistantReport(m.result.route,m.result.requiredCategories,m.result):null;
 const intent=m.result?.route?.intent;
 const fallback=m.result?.mode==='knowledge'?fallbackLabel(m.result.reason):'';
 const engine=m.result?.mode==='gemini'?(['hybrid','grounded_sections'].includes(m.result.composition)?T('إجابة مدعومة بالأدلة · Gemini','Gemini · evidence-grounded answer'):
  m.result.composition==='guided'?T('إرشاد تحضيري · Gemini','Gemini · preparation guidance'):T('بمساعدة Gemini','Gemini-assisted')):fallback;
 const actions=report?.links||(intent==='analysis'?[walletAction()]:
  !m.result?.serviceCard&&!m.result?.route?.pending&&assistantReadinessId(m.result?.route)?[readinessAction(m.result.route)]:[]);
 const options=last&&!chatting?assistantOptions(m.result?.clarificationOptions):[];
 const next=last&&!chatting&&!options.length?assistantOptions(m.result?.next).slice(0,3):[];
 const choices=options.length?`<div class="assistant-followups assistant-choices" role="group" aria-label="${T('خيارات التوضيح','Clarification choices')}">
   ${options.map(p=>btn('suggest-followup',p.label,'','secondary',p.message)).join('')}</div>`:'';
 return `<article class="chat-message assistant-response" data-reply-index="${index}"><img src="/mark.svg" width="30" height="30" alt="" class="assistant-message-avatar">
 <div class="assistant-answer-wrap"><div class="bubble chat-answer" dir="${lang==='ar'?'rtl':'ltr'}">
 ${engine?`<span class="assistant-mode ${fallback?'is-guide':''}">${esc(engine)}</span>`:''}
 ${m.result?(report?.blocks?'':chatBlocks(m.result.blocks)):`<p class="chat-legacy">${T('رد محفوظ من نسخة سابقة','Saved reply from an earlier version')}</p>${state.walletChat?`<p>${esc(m.text)}</p>`:''}`}
 ${report?`<div class="chat-local assistant-readiness-card">${intent==='readiness'?'<h3>'+T('ملخص جاهزيتك','Readiness summary')+'</h3>':''}${state.walletChat?`<span class="small muted">${report.ai?T('الأولوية رتّبها Gemini · الحقائق محسوبة من بياناتك','Priority selected by Gemini · facts calculated from your records'):T('بيانات محسوبة داخل هذا المتصفح','Calculated from data in this browser')}</span>`:''}${report.blocks?chatBlocks(report.blocks):`<p>${esc(report.text)}</p>`}</div>`:''}
 ${assistantServiceCard(m.result?.serviceCard,m.result?.route)}
 ${assistantSources(m.result?.sources,index)}
 ${assistantSearchSuggestions(m.result?.search)}
 ${chatActions(actions)}</div>${choices}
 <div class="assistant-message-tools" aria-label="${T('أدوات الرد','Reply tools')}">
 ${btn('copy-reply',T('نسخ','Copy'),'','ghost',index)}
 ${last&&m.result&&!m.local&&!chatting?btn('regenerate',T('أعد صياغة الرد','Regenerate'),'','ghost',index):''}
 ${m.result?['yes','no'].map(value=>`<button class="btn ghost" type="button" data-act="rate-reply" data-value="${index}:${value}" aria-pressed="${m.useful===value}">${value==='yes'?T('مفيد','Useful'):T('غير مفيد','Not useful')}</button>`).join(''):''}
 </div>${next.length?`<div class="assistant-followups" role="group" aria-label="${T('أسئلة متابعة مقترحة','Suggested follow-ups')}">${next.map(p=>btn('suggest-followup',p.label,'','secondary',p.message)).join('')}</div>`:''}</div></article>`;
}
function assistantThread(){
 if(!Array.isArray(state.conversations))state.conversations=[];
 let thread=state.conversations.find(c=>c.id===state.activeConversation);
 if(!thread){
  thread={id:uid(),title:'',messages:Array.isArray(state.chat)?state.chat:[]};
  state.conversations.unshift(thread);state.activeConversation=thread.id;
 }
 state.chat=thread.messages;
 return thread;
}
function appendChat(message){
 const thread=assistantThread();
 thread.messages.push(message);
 if(thread.messages.length>50)thread.messages.splice(0,thread.messages.length-50);
 save();
}
function fallbackLabel(reason){
 const detail={
  unconfigured:T('Gemini غير مهيّأ','Gemini not configured'),
  busy:T('بلغ Gemini حدّ الطلبات','Gemini rate limit reached'),
  quota:T('بلغ Gemini حدّ الطلبات','Gemini rate limit reached'),
  timeout:T('انتهت مهلة Gemini','Gemini timed out'),
  provider_access:T('تعذّر الوصول إلى Gemini','Gemini access unavailable'),
  API_KEY_INVALID:T('مفتاح Gemini غير صالح','Gemini key is invalid'),
  API_KEY_EXPIRED:T('انتهت صلاحية مفتاح Gemini','Gemini key expired'),
  BILLING_DISABLED:T('الفوترة غير مفعّلة في مشروع Gemini','Gemini project billing is disabled'),
  PROJECT_BILLING_DISABLED:T('الفوترة غير مفعّلة في مشروع Gemini','Gemini project billing is disabled'),
  SERVICE_DISABLED:T('واجهة Gemini API معطّلة في المشروع','Gemini API is disabled for the project'),
  model_unavailable:T('نموذج Gemini المحدد غير متاح','Configured Gemini model is unavailable'),
  evidence_validation:T('تعذّر تأكيد الرد الآلي بالأدلة','Generated reply could not be verified against evidence'),
  unavailable:T('Gemini غير متاح مؤقتًا','Gemini temporarily unavailable')
 }[reason];
 return T('دليل أثر','ATHAR guide')+(detail?' · '+detail:'');
}

function assistant(){
 let thread=assistantThread();
 const record=query.get('record');
 const jurisdiction=query.get('jurisdiction');
 const plan=query.get('plan');
 if(record&&/^[A-Z]+-\d{3}$/.test(record)){
  const linked={record,jurisdiction,plan};
  const same=c=>c.linked?.record===record&&c.linked.jurisdiction===jurisdiction&&c.linked.plan===plan;
  if(!same(thread)){
   cancelChat();chatError='';chatRequestId=null;chatReplaceIndex=null;
   const known=state.conversations.find(same);
   if(known)thread=known;
   else if(!thread.messages.length&&!thread.linked)thread.linked=linked;
   else {
    thread={id:uid(),title:'',messages:[],linked};
    state.conversations.unshift(thread);
   }
   state.activeConversation=thread.id;state.chat=thread.messages;save();
  }
 }
 const history=state.chat.length>0;
 const latest=state.chat.findLast(m=>m.result?.mode&&!m.local)?.result;
 const status=chatting?T('جارٍ إعداد الرد','Preparing your answer'):
  chatError?T('الرد غير مكتمل','Reply incomplete'):
  latest?.mode==='gemini'?T('الرد الأخير بمساعدة Gemini','Last reply assisted by Gemini'):
  latest?.mode==='knowledge'?T('الرد الأخير من دليل أثر','Last reply from the ATHAR guide'):
  T('تُفحص الخدمة عند الإرسال','Service checked when you send');
 return `<section class="panel chat assistant-chat" aria-labelledby="assistant-title">
 <header class="chat-header"><div class="row assistant-brand"><img class="chat-avatar" src="/mark.svg" width="43" height="43" alt="">
 <div><h1 id="assistant-title">${T('اسأل أثر','Ask ATHAR')}</h1><p class="muted small">${T('مساعدك الذكي للوثائق والمعاملات الحكومية','Your assistant for documents and civic services')}</p></div></div>
 <div class="assistant-controls"><span class="assistant-status" role="status">${esc(status)}</span>
 ${btn('new-chat',T('محادثة جديدة','New conversation'),'plus','secondary')}
 <details class="assistant-menu"><summary aria-label="${T('خيارات المحادثة','Conversation options')}">${I('settings')}</summary><div class="assistant-menu-panel">
 <strong>${T('سجلّ المحادثات','Conversation history')}</strong>
 ${state.conversations.map(c=>`<button type="button" class="btn ghost assistant-history-link" aria-pressed="${c===thread}" data-act="open-chat" data-value="${esc(c.id)}">${esc(c.title||c.messages.find(m=>m.role==='user')?.text.slice(0,44)||T('محادثة جديدة','New conversation'))}</button>`).join('')}
 ${btn('rename-chat',T('تغيير الاسم','Rename conversation'),'edit','ghost')}
 ${history||state.conversations.length>1?btn('clear-chat',T('حذف المحادثة','Delete conversation'),'trash','ghost'):''}
 ${btn('clear-history',T('مسح السجل','Clear history'),'trash','ghost')}
 <p class="small muted">${T('السجل والتقييم محفوظان في هذا المتصفح.','History and feedback are saved in this browser.')}</p>
 ${Object.entries(reportActions).map(([id,[ar,en,icon]])=>btn('chat-report',T(ar,en),icon,'ghost',id)).join('')}
 </div></details></div></header>
 <div class="chat-log" id="chat-log" role="log" aria-live="polite" tabindex="0" aria-label="${T('سجل المحادثة','Conversation history')}">
 ${history?state.chat.map((m,i)=>chatMessage(m,i,i===state.chat.length-1)).join(''):`<div class="assistant-welcome"><img class="assistant-welcome-mark" src="/mark.svg" width="62" height="62" alt="">
 <h2>${T('كيف يمكنني مساعدتك اليوم؟','How can I help you today?')}</h2>
 <p class="muted">${T('اسألني عن وثائقك، جهّز معاملاتك، واعرف الخطوات اللازمة لاستعادة أوراقك الرسمية.','Ask about your documents, prepare for services, or find a starting point to recover lost records.')}</p>
 <div class="assistant-suggestions">${prompts.map(([ar,en,icon],i)=>btn('prompt',T(ar,en),icon,'secondary',i)).join('')}</div></div>`}
 ${chatting?`<div class="chat-message"><div class="bubble typing" role="status"><span class="assistant-pulse" aria-hidden="true"></span>${T('جارٍ البحث في دليل المعاملات وإعداد الرد…','Checking the service guide and preparing your answer…')}</div></div>`:''}
 ${chatError?`<div class="chat-message"><div class="bubble"><p class="error" role="alert">${esc(chatError)}</p><div class="actions">${btn('retry-chat',T('إعادة المحاولة','Retry'),'','secondary')}${link('/readiness',T('دليل التحضير','Preparation guide'),'list','ghost')}</div></div></div>`:''}
 </div>
 <div class="chat-composer">
 <form data-form="chat"><textarea name="message" rows="1" required maxlength="900" aria-label="${T('رسالتك','Your message')}" placeholder="${T('اسأل عن وثائقك أو معاملاتك…','Ask about your documents or a service…')}" dir="auto"></textarea>
 ${chatting?btn('cancel-chat',T('إيقاف','Stop'),'close','secondary'):`<button class="btn" type="submit">${I('send')}${T('إرسال','Send')}</button>`}</form>
 <div class="assistant-privacy">
 <label class="check small"><input type="checkbox" role="switch" data-select="chat-consent" ${state.walletChat?'checked':''}>${T('الوصول إلى بيانات وثائقي','Access my document data')}</label>
 <details><summary>${T('الخصوصية','Privacy')}</summary>
 <label class="check small"><input type="checkbox" data-select="chat-ai-consent" ${state.walletChat&&state.walletChatAI?'checked':''} ${state.walletChat?'':'disabled'}>${T('اسمح لـ Gemini بترتيب الأولويات من مؤشرات بلا أسماء أو تواريخ مطلقة','Let Gemini prioritize using indicators without names or calendar dates')}</label><p>${T('قد تُرسل رسائلك إلى Google Gemini. يستخدم البحث مصطلحات عامة عن الخدمة والمنطقة. تتم مقارنة الوثائق داخل متصفحك. يتيح الإذن الإضافي إرسال حالات البنود والفروق بالأيام دون أسماء أو ملفات أو تواريخ مطلقة. تبقى سجلات الأسرة محجوبة. لا تكتب معلومات شخصية.','Messages may be sent to Google Gemini. Search uses public terms about the service and region. Wallet comparisons run locally. Extra consent allows sending statuses and relative day counts without names, files or calendar dates. Family records remain excluded. Keep personal information out of messages.')}</p></details>
 <span class="muted small assistant-keyboard">${T('Enter للإرسال · Shift+Enter لسطر جديد','Enter to send · Shift+Enter for a new line')}</span>
 </div><p class="error" id="chat-error" role="alert"></p></div></section>`;
}
let chatError='', chatRequest, chatRequestId, chatReplaceIndex=null, chatRetryAt=0;
let chatBrowserId;
function assistantBrowserId(){
 if(chatBrowserId)return chatBrowserId;
 chatBrowserId=crypto.randomUUID();
 try{
  const saved=sessionStorage.getItem('athar-assistant-browser');
  if(saved&&/^[a-f0-9-]{36}$/i.test(saved))chatBrowserId=saved;
  else sessionStorage.setItem('athar-assistant-browser',chatBrowserId);
 }catch{/* The same page still has an anonymous ID. */}
 return chatBrowserId;
}
const factsReady=import('/assistant-facts.js').then(module=>{
 factsEngine=module;
 if(page==='/assistant'&&!chatting)updateChat();
}).catch(()=>{});

function updateChat(forceBottom=false, focusComposer=false, replyIndex=null){
 if(page!=='/assistant')return;
 const log=document.querySelector('#chat-log');
 const position=log?.scrollTop||0;
 const nearBottom=!log||log.scrollHeight-log.clientHeight-position<64;
 const previous=document.querySelector('[name=message]');
 const value=previous?.value||'';
 const focused=previous===document.activeElement;
 const sourcePanels=[...document.querySelectorAll('.chat-references[open]')].map(panel=>panel.dataset.sourceReply);
 const privacyOpen=Boolean(document.querySelector('.assistant-privacy details[open]'));
 render();
 const next=document.querySelector('#chat-log');
 for(const panel of next.querySelectorAll('.chat-references'))panel.open=sourcePanels.includes(panel.dataset.sourceReply);
 document.querySelector('.assistant-privacy details').open=privacyOpen;
 next.scrollTop=forceBottom||nearBottom?next.scrollHeight:position;
 if(nearBottom&&replyIndex!==null){
  const reply=next.querySelector(`[data-reply-index="${replyIndex}"]`);
  if(reply&&reply.offsetHeight>next.clientHeight-24)next.scrollTop+=reply.getBoundingClientRect().top-next.getBoundingClientRect().top-12;
 }
 const input=document.querySelector('[name=message]');
 input.value=value;
 sizeComposer(input);
 if(focused||focusComposer)input.focus({preventScroll:true});
}
function sizeComposer(input){
 input.style.height='auto';
 input.style.height=Math.min(132,input.scrollHeight)+'px';
}
function cancelChat(){
 chatGeneration++;
 chatRequest?.abort();
 chatting=false;
}
function chatCoolingDown(){
 const seconds=Math.ceil((chatRetryAt-Date.now())/1000);
 if(seconds<=0)return false;
 chatError=T('رسالتك محفوظة. اضغط «إعادة المحاولة» بعد '+seconds+' ثانية.','Your message is saved. Retry in '+seconds+' seconds.');
 updateChat();
 return true;
}
function retryAfterSeconds(value){
 const delay=value&&/^\d+$/.test(value)?Number(value):value?(Date.parse(value)-Date.now())/1000:NaN;
 return Number.isFinite(delay)?Math.max(1,Math.min(86400,Math.ceil(delay))):30;
}
function chatRecoveryMessage(code){
 if(code==='busy')return T('رسالتك محفوظة. المحاولات كثيرة مؤقتًا. اضغط «إعادة المحاولة» بعد قليل.',
  'Your message is saved. Too many requests are arriving. Retry in a moment.');
 if(code==='timeout')return T('رسالتك محفوظة. تأخّر الرد. اضغط «إعادة المحاولة» أو افتح دليل التحضير.',
  'Your message is saved. The response took too long. Retry or open the preparation guide.');
 if(code==='network'||!navigator.onLine)return T('رسالتك محفوظة. تحقّق من اتصال الإنترنت واضغط «إعادة المحاولة».',
  'Your message is saved. Check your internet connection and retry.');
 if(code==='incomplete')return T('رسالتك محفوظة. وصل رد غير مكتمل. اضغط «إعادة المحاولة».',
  'Your message is saved. The reply was incomplete. Select Retry.');
 if(code==='invalid_request')return T('رسالتك محفوظة. اختصر السؤال أو جرّب سؤالًا آخر.',
  'Your message is saved. Try a shorter question or ask about a different detail.');
 return T('رسالتك محفوظة. خدمة المساعد غير متاحة مؤقتًا. اضغط «إعادة المحاولة» أو افتح دليل التحضير.',
  'Your message is saved. The assistant is temporarily unavailable. Retry or open the preparation guide.');
}
async function requestChat(replaceIndex=null){
 if(chatting||chatCoolingDown())return;
 chatReplaceIndex=replaceIndex;
 const turns=state.chat.filter(m=>m.role==='user').slice(-3).map(m=>m.text.slice(0,900));
 if(!turns.length)return;
 const messages=replaceIndex===null?state.chat:state.chat.slice(0,replaceIndex);
 const previous=messages.findLast(m=>m.result?.route&&!m.local)?.result.route;
 const linked=assistantThread().linked;
 const requestedRecord=linked?.record;
 const context=previous?{intent:previous.intent,service:previous.service,variant:previous.variant,target:previous.target,
  record:previous.record,jurisdiction:previous.jurisdiction,fields:previous.fields,pending:previous.pending,pendingRetried:previous.pendingRetried,
  documentType:previous.documentType,filingDocumentType:previous.filingDocumentType,shown:previous.shown,
  locality:previous.locality,hostCountry:previous.hostCountry,regionalCase:previous.regionalCase}:{};
 if(requestedRecord&&!previous){
  context.record=requestedRecord;
  context.target='';
  context.service='none';
  context.variant='none';
  context.jurisdiction=linked?.jurisdiction;
 }
 chatError='';chatting=true;
 const generation=++chatGeneration;
 const controller=new AbortController();
 const requestId=chatRequestId||=crypto.randomUUID();
 chatRequest=controller;
 const timer=setTimeout(()=>controller.abort('timeout'),22_000);
 let completedReply=null;
 updateChat(true,true);
 try{
  const response=await fetch('/api/assistant',{method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({lang,turns,context,requestId,browserId:assistantBrowserId()}),signal:controller.signal});
  const result=await response.json().catch(()=>null);
  if(!response.ok){
   if(response.status===429){
    chatRetryAt=Date.now()+retryAfterSeconds(response.headers.get('retry-after'))*1000;
    throw new Error('busy');
   }
   throw new Error(response.status===504||response.status===408?'timeout':response.status===400?'invalid_request':'unavailable');
  }
  if(!result?.route||typeof result.route!=='object'||Array.isArray(result.route)||!Array.isArray(result.blocks)||
   result.blocks.some(block=>typeof block?.text!=='string'))throw new Error('incomplete');
  if(generation!==chatGeneration)return;
  const samePlanRecord=(assistantReadinessId(result.route)||result.route.record)===requestedRecord;
  if(samePlanRecord&&result.route.intent==='readiness'&&result.route.jurisdiction===linked?.jurisdiction&&linked?.plan)result.route.readinessPlan=linked.plan;
  if(result.anonymousPrioritizationAvailable===true&&state.walletChat&&state.walletChatAI&&result.route.intent==='readiness'){
   await factsReady;
   const snapshot=state.walletChat&&state.walletChatAI&&generation===chatGeneration?collectPlanAnalysis(result.route,assistantScope()).input:null;
   const fingerprint=snapshot?JSON.stringify(snapshot):null;
   const recent=state.chat.slice(-8).map(message=>aiPriorities.get(message.result))
    .find(ai=>ai&&ai.fingerprint===fingerprint);
   if(recent)aiPriorities.set(result,recent);
   else if(snapshot){
    try{
     const reply=await fetch('/api/assistant',{method:'POST',headers:{'content-type':'application/json'},signal:controller.signal,
      body:JSON.stringify({mode:'prioritize',anonymousConsent:true,requestId,browserId:assistantBrowserId(),...snapshot})});
     if(reply.ok&&state.walletChat&&state.walletChatAI&&generation===chatGeneration){
      const ai=await reply.json();
      if(state.walletChat&&state.walletChatAI&&generation===chatGeneration)aiPriorities.set(result,{...ai,fingerprint});
     }
    }catch{/* A local report remains available when optional prioritization fails. */}
   }
  }
  if(generation!==chatGeneration)return;
  chatRequestId=null;
  chatReplaceIndex=null;
  chatRetryAt=0;
  if(replaceIndex===null)appendChat({role:'assistant',result});
  else {state.chat[replaceIndex]={role:'assistant',result};save();}
  completedReply=replaceIndex??state.chat.length-1;
 }catch(error){
  if(generation!==chatGeneration)return;
  const code=controller.signal.reason==='timeout'?'timeout':error instanceof TypeError?'network':error.message;
  chatError=chatRecoveryMessage(code);
 }finally{
  clearTimeout(timer);
  if(generation===chatGeneration){chatting=false;chatRequest=null;updateChat(false,false,completedReply);}
 }
}
function sendMessage(raw){
 const value=raw.trim();
 if(!value||chatting||chatCoolingDown())return;
 chatRequestId=crypto.randomUUID();
 chatReplaceIndex=null;
 const input=document.querySelector('[name=message]');if(input)input.value='';
 appendChat({role:'user',text:value});requestChat();
}
function settings(){
 return head(T('الإعدادات والخصوصية','Settings and privacy'),T('تحكّم بتفضيلاتك وبيانات النسخة التجريبية.','Manage your demo preferences and data.'))
 +`<div class="dashboard-grid"><section class="panel"><h2>${T('التفضيلات','Preferences')}</h2>
 <div class="list-row"><div class="grow"><strong>${T('لغة الواجهة','Interface language')}</strong><span class="muted small">${T('العربية','English')}</span></div>${btn('lang',T('English','العربية'),'globe','secondary')}</div>
 <label class="list-row check"><input type="checkbox" data-select="family" ${state.family?'checked':''}><span><strong>${T('المجموعات العائلية','Family collections')}</strong><span class="muted small">${T('أظهر مجموعات العائلة في المحفظة والمقارنة.','Show family collections in the wallet and checklist comparison.')}</span></span></label>
 <label class="list-row check"><input type="checkbox" data-select="chat-consent" ${state.walletChat?'checked':''}><span><strong>${T('بيانات المساعد','Assistant data access')}</strong><span class="muted small">${T('اسمح للمساعد بمراجعة بيانات المحفظة والخطط غير العائلية داخل هذا المتصفح.','Allow local access to non-family wallet metadata and plans in this browser.')}</span></span></label>
 </section><section class="panel"><div class="row">${tile('shield')}<h2>${T('البيانات التجريبية','Demo data')}</h2></div><p class="spaced">${T('الوثائق والمحادثات محفوظة في هذا المتصفح فقط. يمكن لمن يصل إلى ملف المتصفح قراءتها، وقد تُفقد إذا مسحت بيانات الموقع. لا تستخدم ملفات حقيقية.','Documents and chats are stored in this browser. Anyone with access to the browser profile can read them. Clearing site data deletes them. Use fictional files only.')}</p><p class="spaced muted">${T('الوضع التجريبي متاح بدون حساب.','Demo mode is available without an account.')}</p>
 <div class="actions spaced">${btn('reset',T('استعادة بيانات العرض','Reset demo data'),'edit','secondary')}${btn('erase',T('حذف بياناتي','Delete my data'),'trash','secondary')}${sessionStorage.getItem(demoSession)?btn('logout',T('تسجيل الخروج','Sign out'),'','ghost'):link('/',T('إنهاء العرض','Exit demo'),'home','ghost')}</div></section></div>`;
}
function loginPage(){
 const title=T('تسجيل الدخول','Sign in');
 return `<main class="login-page" aria-labelledby="login-title">
 <header class="login-header"><a class="brand" href="/" aria-label="ATHAR"><img src="/mark.svg" alt=""><span><b>أثَر</b><small>ATHAR</small></span></a>${btn('lang',T('English','العربية'),'globe','secondary')}</header>
 <div class="login-layout"><div class="login-photo"><img src="/citizen-documents.webp" alt="" width="1200" height="800"></div>
 <section class="login-panel"><h1 id="login-title">${title}</h1>
 <p class="muted">${T('استخدم بيانات الحساب التجريبي للانتقال إلى لوحة أثَر.','Use the demo account credentials to open the ATHAR dashboard.')}</p>
 <dl class="login-demo">
 <div><dt>${T('اسم المستخدم التجريبي','Demo username')}</dt><dd><code dir="ltr">${demoCredentials.username}</code></dd></div>
 <div><dt>${T('كلمة المرور التجريبية','Demo password')}</dt><dd><code dir="ltr">${demoCredentials.password}</code></dd></div>
 </dl>
 ${form('login',`<div class="login-fields">
 ${field(T('اسم المستخدم','Username'),input('username','','text','required maxlength="100" autocomplete="off" autocapitalize="none" spellcheck="false" dir="auto"'))}
 <div>${field(T('كلمة المرور','Password'),input('password','','password','id="login-password" required maxlength="100" autocomplete="off" dir="ltr"'))}
 <button class="btn ghost login-toggle" type="button" data-act="toggle-password" aria-controls="login-password" aria-pressed="false">${I('eye')}${T('إظهار كلمة المرور','Show password')}</button></div></div>`,title,'lock')}
 <div class="login-guest">${link('/dashboard',T('متابعة كزائر','Continue as a guest'),'','ghost')}</div>
 </section></div></main>`;
}
function render(){
 const currentPath=location.pathname+location.search+location.hash;
 const canonical=canonicalPath(currentPath);
 if(canonical!==currentPath)history.replaceState(history.state,'',canonical);
 page=pathOf();query=new URLSearchParams(location.search);
 document.documentElement.lang=lang;document.documentElement.dir=T('rtl','ltr');
 if(page==='/login'){
  app.innerHTML=loginPage();
  document.title=T('تسجيل الدخول | أثَر','Sign in | ATHAR');
  return;
 }
 if(page==='/documents'){
  if(query.has('collection')) collection=query.get('collection');
  if(query.has('filter'))docFilter=query.get('filter');
 }
 if(page==='/readiness'){
  const category=query.get('category');
  serviceFilter=Object.hasOwn(serviceGroups,category)?category:'all';
 }
 const views={'/':dashboard,'/dashboard':dashboard,'/documents':documents,'/readiness':readiness,'/assistant':assistant,'/notifications':notifications,'/settings':settings};
 const view=views[page]||(()=>head(T('الصفحة غير موجودة','Page not found'),'',link('/dashboard',T('العودة للرئيسية','Back to overview'),'home')));
 app.innerHTML=shell(view());
 const current=nav.find(n=>page===n[0]||page.startsWith(n[0]+'/'));
 document.title=current?`${T(current[1],current[2])} | أثَر`:'أثَر | ATHAR';
 const messages=document.querySelector('#chat-log');if(messages) messages.scrollTop=messages.scrollHeight;
}
function navigate(path,replace=false){
 const destination=new URL(path,location.origin);
 if(page==='/documents'&&destination.pathname==='/documents'&&destination.searchParams.has('doc')&&destination.searchParams.get('collection')===collection){
  if(!replace)history.pushState({},'',path);
  else history.replaceState({},'',path);
  query=destination.searchParams;
  viewDocument(query.get('doc'));
  return;
 }
 if(dialog.open) dialog.close();
 route(path,replace);
 if(page==='/documents'&&query.has('doc'))viewDocument(query.get('doc'));
}
function confirmAction(title,text,action,id=''){
 modal(title,`<p>${esc(text)}</p><div class="actions spaced">${btn(action,T('تأكيد','Confirm'),'check','danger',id)}${btn('close',T('إلغاء','Cancel'),'','secondary')}</div>`);
}
function closeModal(){
 if(dialog.open) dialog.close();
 if(page==='/documents'&&query.has('doc')){
  query.delete('doc');
  history.replaceState({},'','/documents'+(query.size?'?'+query:''));
 }
}
function changeDocument(id){
 const d=state.docs.find(x=>x.id===id);
 if(!d)return;
 state.docs=state.docs.filter(x=>x.id!==id);
 state.docs.forEach(x=>{if(x.related)x.related=x.related.filter(related=>related!==id);});
 save();closeModal();render();notify(T('حُذفت الوثيقة.','Document deleted.'));
}
function commitDocument(){
 if(!reviewDocument)return;
 const next=reviewDocument;
 const previousDocs=state.docs,previousActivity=state.activity;
 const old=state.docs.find(d=>d.id===next.id);
 state.docs=[next,...state.docs.filter(d=>d.id!==next.id).map(d=>({...d,related:d.collection===next.collection?d.related:d.related?.filter(id=>id!==next.id)}))];
 state.activity=[...state.activity];
 act(old?['تم تحديث وثيقة','Document updated']:['أُضيفت وثيقة جديدة','New document added']);
 if(!save()){state.docs=previousDocs;state.activity=previousActivity;return;}
 reviewDocument=null;reviewAttachment=null;
 closeModal();
 if(page==='/documents'||page==='/dashboard'||page==='/') {
  docFilter='all';docSearch='';docValidity='all';navigate('/documents?collection='+encodeURIComponent(next.collection));
 } else render();
 notify(T('تم حفظ الوثيقة.','Document saved.'));
}
function clearDemo(reset){
 cancelChat();chatError='';chatRequestId=null;chatReplaceIndex=null;state=seed();
 if(!reset){state.docs=[];state.plans=[];state.collections=[];state.activity=[];}
 draft=null;reviewDocument=null;reviewAttachment=null;collection='personal';docFilter='all';docSearch='';docValidity='all';save();closeModal();navigate('/dashboard');
 notify(reset?T('تمت استعادة بيانات العرض.','Demo data restored.'):T('تم حذف بيانات العرض.','Demo data deleted.'));
}
const actions={
 menu:()=>{document.querySelector('#rail').classList.add('open');document.querySelector('[data-act=menu]').setAttribute('aria-expanded','true');document.querySelector('.rail-close button')?.focus();},
 'menu-close':()=>{const rail=document.querySelector('#rail');if(!rail?.classList.contains('open'))return;rail.classList.remove('open');const toggle=document.querySelector('[data-act=menu]');toggle.setAttribute('aria-expanded','false');toggle.focus();},
 lang:()=>{lang=T('en','ar');localStorage.setItem('athar-language',lang);serviceFilter='all';const viewed=dialog.open&&page==='/documents'?query.get('doc'):null;if(dialog.open)dialog.close();render();if(viewed)viewDocument(viewed);},
 close:closeModal,
 'toggle-password':()=>{
  const password=document.querySelector('#login-password');
  const toggle=document.querySelector('.login-toggle');
  const show=password.type==='password';
  password.type=show?'text':'password';
  toggle.setAttribute('aria-pressed',String(show));
  toggle.innerHTML=I('eye')+(show?T('إخفاء كلمة المرور','Hide password'):T('إظهار كلمة المرور','Show password'));
 },
 'logout':()=>{sessionStorage.removeItem(demoSession);navigate('/login');},
 'new-doc':()=>documentForm(),
 'edit-doc':id=>documentForm(id),
 'add-missing':value=>{const [id,group]=value.split('|');documentForm('',id,collectionOptions().some(([key])=>key===group)?group:'personal');},
 'remove-wallet-filter':id=>{
  if(id==='category'){docFilter='all';query.delete('filter');}
  if(id==='validity')docValidity='all';
  if(id==='collection'){collection='personal';query.delete('collection');}
  history.replaceState({},'',page+(query.size?'?'+query:''));
  refreshWallet();
  document.querySelector('.wallet-filter-toggle')?.focus({preventScroll:true});
 },
 'wallet-download':id=>{
  const record=visibleDocs().find(d=>d.id===id);
  const file=record&&documentFile(record);
  if(!file)return;
  const download=document.createElement('a');
  download.href=file.data;download.download=file.name;download.click();
 },
 'doc-validity':id=>{docValidity=docValidity===id?'all':id;refreshWallet('doc-validity',id);},
 'toggle-doc-filters':()=>{walletFiltersOpen=!walletFiltersOpen;refreshWallet('toggle-doc-filters');document.querySelector('.wallet-filter-toggle')?.focus({preventScroll:true});},
 'reset-doc-filters':()=>{
  docSearch='';docValidity='all';docFilter='all';collection='personal';
  query.delete('filter');query.delete('collection');
  history.replaceState({},'',page+(query.size?'?'+query:''));
  refreshWallet();document.querySelector('[data-filter=doc]')?.focus({preventScroll:true});
 },
 'doc-view':id=>{docView=id;refreshWallet('doc-view',id);},
 'new-group':newGroup,
 'save-doc':commitDocument,
 'back-review':()=>{
  if(!reviewDocument)return;
  const d=reviewDocument;
  const existing=state.docs.some(x=>x.id===d.id);
  documentForm(existing?d.id:'',d.category,d.collection,{document:d,...reviewAttachment});
 },
 'show-expiry':()=>{const f=dialog.querySelector('[data-form=doc]');if(f){setExpiryVisibility(f,true);f.elements.expiry.focus();}},
 'confirm-doc-delete':id=>confirmAction(T('حذف الوثيقة؟','Delete this document?'),T('سيُحذف سجل الوثيقة وملفها من هذا المتصفح.','The record and attachment will be removed from this browser.'),'delete-doc',id),
 'delete-doc':changeDocument,
 'save-plan':()=>{if(!draft)return;
  if(draft.research){const duplicate=state.plans.find(p=>p.record===draft.record&&
   ['jurisdiction','applicant','collection','date','mission','copies','conflict','compare','lossLocation',...Object.keys(requirementConditions)].every(k=>p[k]===draft[k])&&
   JSON.stringify(p.affected)===JSON.stringify(draft.affected));
   if(duplicate&&!window.confirm(T('توجد خطة مطابقة. هل تريد حفظ نسخة أخرى؟','A matching plan exists. Save another copy?')))return;
  }
  state.plans.unshift(draft);act(['تم حفظ قائمة تحضير','Preparation checklist saved']);const path=planPath(draft);draft=null;save();navigate(path);notify(T('حُفظت قائمة التحضير.','Preparation checklist saved.'));},
 'edit-plan':id=>{const p=state.plans.find(x=>x.id===id);if(p)navigate(planPath(p)+'&edit=1');},
 'review-plan':id=>{state.review=state.review.includes(id)?state.review.filter(x=>x!==id):[...state.review,id];state.read=state.read.filter(x=>x!=='review-'+id);save();render();},
 'confirm-plan-delete':id=>confirmAction(T('حذف القائمة؟','Delete this checklist?'),T('سيتم حذف الخطة وتقدّمها.','The plan and its progress will be removed.'),'delete-plan',id),
 'delete-plan':id=>{state.plans=state.plans.filter(p=>p.id!==id);state.review=state.review.filter(x=>x!==id);save();navigate(page);notify(T('حُذفت القائمة.','Checklist deleted.'));},
 print:()=>window.print(),
 'service-filter':id=>{
  if(id==='all')query.delete('category');else query.set('category',id);
  history.replaceState(history.state,'',page+(query.size?'?'+query:''));
  render();document.querySelector(`[data-act="service-filter"][data-value="${CSS.escape(id)}"]`)?.focus({preventScroll:true});
 },
 prompt:id=>{const suggestion=prompts[Number(id)];if(suggestion)sendMessage(T(suggestion[0],suggestion[1]));},
 'suggest-followup':sendMessage,
 'new-chat':()=>{
  cancelChat();chatError='';chatRequestId=null;chatReplaceIndex=null;
  const thread=assistantThread();
  if(thread.messages.length||thread.linked){
   const created={id:uid(),title:'',messages:[]};
   state.conversations.unshift(created);state.activeConversation=created.id;state.chat=created.messages;
  }
  history.replaceState(history.state,'','/assistant');query=new URLSearchParams();save();updateChat(true,true);
 },
 'open-chat':id=>{
  if(!state.conversations.some(c=>c.id===id))return;
  cancelChat();chatError='';chatRequestId=null;chatReplaceIndex=null;state.activeConversation=id;assistantThread();
  history.replaceState(history.state,'','/assistant');query=new URLSearchParams();save();updateChat(true,true);
 },
 'rename-chat':()=>{
  const title=T('اسم المحادثة','Conversation name');
  modal(T('تغيير اسم المحادثة','Rename conversation'),form('chat-rename',
   field(title,input('title',assistantThread().title,'text','required maxlength="80"')),T('احفظ الاسم','Save name')));
 },
 'clear-chat':()=>confirmAction(T('حذف المحادثة؟','Delete this conversation?'),T('سيُحذف هذا السجل من المتصفح.','This conversation will be removed from this browser.'),'delete-chat'),
 'delete-chat':()=>{
  cancelChat();chatError='';chatRequestId=null;chatReplaceIndex=null;state.conversations=state.conversations.filter(c=>c.id!==state.activeConversation);
  state.activeConversation=state.conversations[0]?.id;state.chat=[];assistantThread();
  history.replaceState(history.state,'','/assistant');query=new URLSearchParams();closeModal();save();updateChat(true,true);
 },
 'clear-history':()=>confirmAction(T('مسح سجل المحادثات؟','Clear conversation history?'),T('ستُحذف جميع المحادثات من هذا المتصفح.','All conversations will be removed from this browser.'),'delete-history'),
 'delete-history':()=>{
  cancelChat();chatError='';chatRequestId=null;chatReplaceIndex=null;state.conversations=[];state.activeConversation=null;state.chat=[];
  assistantThread();history.replaceState(history.state,'','/assistant');query=new URLSearchParams();closeModal();save();updateChat(true,true);
 },
 'copy-reply':async id=>{
  const m=state.chat[Number(id)];
  if(m?.role!=='assistant')return;
  const report=m.result&&!m.legacy?assistantReport(m.result.route,m.result.requiredCategories,m.result):null;
  const content=(report?.blocks||m.result?.blocks||[]).map(b=>b.text).concat(report?.text||[],
   (m.result?.sources||[]).filter(s=>validSource(s.url)).map(s=>s.title+' '+s.url)).join('\n');
  try{await navigator.clipboard.writeText(content||T('لا يوجد نص للنسخ.','No reply text available.'));notify(T('نُسخ الرد.','Reply copied.'));}
  catch{notify(T('تعذّر النسخ.','Could not copy the reply.'));}
 },
 'rate-reply':value=>{
  const [index,vote]=value.split(':');
  const message=state.chat[Number(index)];
  if(message?.role!=='assistant'||!['yes','no'].includes(vote))return;
  message.useful=message.useful===vote?null:vote;save();updateChat();
  document.querySelector(`[data-act="rate-reply"][data-value="${index}:${vote}"]`)?.focus({preventScroll:true});
 },
 regenerate:id=>{
  const index=Number(id);
  if(chatting||index!==state.chat.length-1||state.chat[index]?.role!=='assistant'||chatCoolingDown())return;
  chatRequestId=crypto.randomUUID();requestChat(index);
 },
 'cancel-chat':()=>{cancelChat();chatError=T('تم إيقاف الرد.','Response stopped.');updateChat();},
 'retry-chat':()=>requestChat(chatReplaceIndex),
 'chat-report':intent=>{
  if(!Object.hasOwn(reportActions,intent))return;
  if(chatting)return;
  chatError='';chatRequestId=null;chatReplaceIndex=null;
  appendChat({role:'assistant',local:true,result:{route:{intent},blocks:[],sources:[],requiredCategories:[]}});
  updateChat(true);
 },
 'read-all':()=>{state.read=[...new Set([...state.read,...notices().map(n=>n.id)])];save();render();},
 'read-notice':id=>{if(!state.read.includes(id))state.read.push(id);save();render();},
 'open-notice':id=>{const n=notices().find(x=>x.id===id);if(n){actions['read-notice'](id);navigate(n.path);}},
 reset:()=>confirmAction(T('استعادة بيانات العرض؟','Reset demo data?'),T('سيتم استبدال تعديلاتك بالبيانات الخيالية الأولية.','Your changes will be replaced with the original fictional data.'),'do-reset'),
 erase:()=>confirmAction(T('حذف جميع البيانات؟','Delete all demo data?'),T('سيُحذف ما حفظته من وثائق وخطط ومحادثات.','All saved documents, plans and chats will be removed.'),'do-erase'),
 'do-reset':()=>clearDemo(true),
 'do-erase':()=>clearDemo(false)
};
document.addEventListener('click',event=>{
 const menu=event.target.closest('.wallet-menu');
 document.querySelectorAll('.wallet-menu[open]').forEach(open=>{if(open!==menu||event.target.closest('.wallet-menu-panel a,.wallet-menu-panel button'))open.open=false;});
 const action=event.target.closest('[data-act]');
 if(action){actions[action.dataset.act]?.(action.dataset.value);return;}
 const a=event.target.closest('a[href]');
 if(!a||a.target||a.hasAttribute('download')||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
 const href=a.getAttribute('href');
 if(href.startsWith('/')&&!href.startsWith('//')){event.preventDefault();navigate(href);}
});
document.addEventListener('cancel',event=>{if(event.target===dialog){event.preventDefault();closeModal();}},true);
document.addEventListener('keydown',event=>{
 const el=event.target;
 if(el.matches('[data-form="chat"] textarea')&&event.key==='Enter'&&!event.shiftKey&&!event.isComposing&&event.keyCode!==229){
  event.preventDefault();
  if(!chatting&&el.value.trim())el.form.requestSubmit();
  return;
 }
 if(event.key!=='Escape'||dialog.open)return;
 const assistantMenu=document.querySelector('.assistant-menu[open]');
 if(assistantMenu){assistantMenu.open=false;assistantMenu.querySelector('summary')?.focus();return;}
 const menu=document.querySelector('.wallet-menu[open]');
 if(menu){menu.open=false;menu.querySelector('summary')?.focus();return;}
 actions['menu-close']();
});
document.addEventListener('input',event=>{
 if(event.target.matches('[data-form="chat"] textarea'))sizeComposer(event.target);
 const filter=event.target.dataset.filter;
 if(filter==='doc'){docSearch=event.target.value;document.querySelector('#doc-results').innerHTML=documentResults();}
 if(filter==='service'){serviceSearch=event.target.value;document.querySelector('#service-results').innerHTML=serviceResults();}
});
document.addEventListener('change',event=>{
 const el=event.target;
 const type=el.dataset.select;
 if(type==='wallet-category'){
  docFilter=el.value;query.delete('filter');
  history.replaceState({},'',page+(query.size?'?'+query:''));
  refreshWallet();document.querySelector('[data-select=wallet-category]')?.focus({preventScroll:true});
 }
 if(type==='collection'){collection=el.value;docFilter='all';docSearch='';docValidity='all';history.replaceState({},'','/documents?collection='+encodeURIComponent(collection));refreshWallet();document.querySelector('[data-select=collection]')?.focus({preventScroll:true});}
 if(type==='doc-validity'){docValidity=el.value;refreshWallet();document.querySelector('[data-select=doc-validity]')?.focus({preventScroll:true});}
 if(type==='sort'){docSort=el.value;document.querySelector('#doc-results').innerHTML=documentResults();}
 if(type==='readiness-jurisdiction'){
  el.form.querySelector('#readiness-mission').hidden=el.value!=='abroad';
  el.form.querySelector('#readiness-conditionals').hidden=el.value!=='gaza';
  const record=knowledgeRecord(el.form.dataset.record)||state.plans.find(p=>p.id===el.form.dataset.id)?.research;
  if(record)el.form.querySelector('#readiness-official-preview').innerHTML=el.value?governmentInfo(record,el.value):'';
 }
 if(type==='readiness-collection')el.form.elements.ownerConfirmed.checked=false;
 if(type==='readiness-applicant'){
  const collection=el.form.elements.collection;
  el.form.querySelector('#readiness-owner-confirmed').hidden=el.value==='self';
  el.form.elements.ownerConfirmed.checked=false;
  const family=state.family&&state.collections.find(c=>c.kind==='family');
  collection.value=el.value==='self'?'personal':family?.id||'personal';
  if(el.value!=='self'&&!family)el.form.elements.compare.checked=false;
 }
 if(type==='readiness-confirm'){
  const p=state.plans.find(x=>x.id===el.dataset.plan)||(draft?.id===el.dataset.plan?draft:null);
  if(!p)return;
  p.confirmations[el.dataset.item]=el.value;
  if(p!==draft){p.updated=Date.now();save();}
  render();
  document.getElementById('confirm-'+el.dataset.item)?.focus({preventScroll:true});
 }
 if(type==='plan-service'){
  document.querySelector('#readiness-service-details').innerHTML=serviceDetails('service',findService(el.value));
 }
 if(type==='doc-type')setExpiryVisibility(el.form);
 if(type==='doc-group')dialog.querySelector('#related-docs').innerHTML=relatedField(el.value,el.form.dataset.id,[]);
 if(type==='family'){state.family=el.checked;save();render();}
 if(type==='chat-ai-consent'){
  state.walletChatAI=state.walletChat&&el.checked;
  if(!state.walletChatAI){aiPriorities=new WeakMap();if(chatting)actions['cancel-chat']();}
  save();updateChat();
  const current=document.querySelector('[data-select=chat-ai-consent]');
  if(current){current.closest('details').open=true;current.focus({preventScroll:true});}
 }
 if(type==='chat-consent'){
  state.walletChat=el.checked;
  if(!el.checked){state.walletChatAI=false;aiPriorities=new WeakMap();if(chatting)actions['cancel-chat']();}
  save();
  if(page==='/assistant'){
   updateChat();
   document.querySelector('[data-select=chat-consent]')?.focus({preventScroll:true});
  }
 }
 if(el.dataset.check){
  const p=state.plans.find(x=>x.id===el.dataset.plan)||(draft?.id===el.dataset.plan?draft:null);
  if(!p)return;
  if(el.checked&&!p.done.includes(el.dataset.check))p.done.push(el.dataset.check);
  if(!el.checked)p.done=p.done.filter(id=>id!==el.dataset.check);
  if(p!==draft){if(p.research)p.updated=Date.now();if(el.checked)act(['اكتمل بند في قائمة التحضير','Preparation item completed']);save();}
  render();
  document.querySelector(`[data-check="${CSS.escape(el.dataset.check)}"]`)?.focus({preventScroll:true});
 }
});
document.addEventListener('invalid',event=>{
 const el=event.target;
 el.setCustomValidity(el.validity.valueMissing?T('هذا الحقل مطلوب.','This field is required.'):'');
 el.addEventListener('input',()=>el.setCustomValidity(''),{once:true});
},true);
document.addEventListener('submit',async event=>{
 const el=event.target;
 if(!el.dataset.form)return;
 event.preventDefault();
 const fields=new FormData(el);
 const error=el.querySelector('.error')||document.querySelector('#chat-error');
 if(error)error.textContent='';
 const submit=el.querySelector('button[type=submit]');
 if(submit)submit.disabled=true;
 try {
  if(el.dataset.form==='chat-rename'){
   const name=String(fields.get('title')||'').trim();
   if(!name)throw Error(T('اكتب اسم المحادثة.','Enter a conversation name.'));
   assistantThread().title=name.slice(0,80);save();closeModal();updateChat();
  }
  if(el.dataset.form==='login'){
   if(fields.get('username').trim()!==demoCredentials.username||fields.get('password')!==demoCredentials.password){
    throw Error(T('اسم المستخدم أو كلمة المرور غير صحيحة. استخدم البيانات التجريبية الموضّحة أعلاه.','Incorrect username or password. Use the demo credentials shown above.'));
   }
   sessionStorage.setItem(demoSession,'1');
   navigate('/dashboard',true);
   notify(T('تم تسجيل الدخول إلى العرض التجريبي.','Signed in to the demo.'));
  }
  if(el.dataset.form==='doc')await validateDocument(el,fields);
  if(el.dataset.form==='chat')sendMessage(String(fields.get('message')));
  if(el.dataset.form==='group'){
   const name=String(fields.get('name')).trim();
   if(!name)throw Error(T('اكتب اسم المجموعة.','Enter a collection name.'));
   const id=uid();state.collections.push({id,name,kind:fields.get('kind'),area:String(fields.get('area')).trim(),notes:String(fields.get('notes')).trim()});save();docFilter='all';docSearch='';docValidity='all';navigate('/documents?collection='+id);notify(T('تم إنشاء المجموعة.','Collection created.'));
  }
  if(el.dataset.form==='readiness-record'){
   const id=el.dataset.id;
   const old=state.plans.find(x=>x.id===id);
   const research=old?.research||knowledgeRecord(el.dataset.record);
   const values=Object.fromEntries(fields);
   if(!research||!['gaza','west_bank','abroad'].includes(values.jurisdiction)||
      !['self','family','minor'].includes(values.applicant))throw Error(T('راجع تفاصيل المعاملة.','Review the transaction details.'));
   const {conflictA,conflictB,affected,...details}=values;
   const keep=old?.applicant===details.applicant&&old?.jurisdiction===details.jurisdiction&&old?.collection===details.collection;
   const p={...details,research,record:research.id,group:research.group,goal:'service',service:research.base,
    id:id||uid(),created:old?.created||Date.now(),updated:Date.now(),compare:fields.has('compare'),ownerConfirmed:fields.has('ownerConfirmed'),
    affected:fields.getAll('affected').filter(c=>recoveryCategories.includes(c)),
    conflict:conflictA&&conflictB?conflictA!==conflictB:!!old?.conflict,done:keep?old.done:[],confirmations:keep?old.confirmations:{}};
   p.requirements=preparationItems(research,p);
   if(old){state.plans=state.plans.map(x=>x.id===id?p:x);save();navigate(planPath(p));}
   else{draft=p;navigate('/readiness?preview=1');}
  }
  if(el.dataset.form==='plan'){
   const values=Object.fromEntries(fields);
   const goal=el.dataset.goal,id=el.dataset.id;
   if(goal==='service'&&!findService(values.service))throw Error(T('اختر خدمة من القائمة.','Choose a service from the list.'));
   const p={...values,id:id||uid(),goal,created:Date.now(),done:[],compare:fields.has('compare')};
   if(goal==='travel'){
    p.destination=p.destination.trim();p.transit=p.transit.trim();p.available=p.available.trim();
    if(!p.destination)throw Error(T('اكتب بلد الوجهة.','Enter a destination.'));
    if(diff(p.date)<0)throw Error(T('اختر تاريخ سفر اليوم أو بعده.','Choose today or a future travel date.'));
   }
   if(['land','family','custom'].includes(goal)){
    p.title=p.title.trim();
    if(!p.title)throw Error(T('أدخل اسمًا لخطة التحضير.','Enter a plan name.'));
   }
   if(goal==='custom'){p.custom=p.custom.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,16);if(!p.custom.length)throw Error(T('أضف بندًا واحدًا على الأقل.','Add at least one checklist item.'));}
   const old=state.plans.find(x=>x.id===id);
   if(old){
    p.created=old.created;
    p.done=items(p).filter(item=>old.done.includes(item.id)&&items(old).some(before=>before.id===item.id&&JSON.stringify(before.label)===JSON.stringify(item.label))&&!(goal==='travel'&&(pair(old.destination)!==p.destination||old.date!==p.date||old.purpose!==p.purpose))&&!(goal==='service'&&old.service!==p.service)).map(item=>item.id);
    state.plans=state.plans.map(x=>x.id===id?p:x);save();navigate(planPath(p));notify(T('تم تحديث الخطة.','Plan updated.'));
   }else{draft=p;navigate(page+'?preview=1');}
  }
 }catch(err){if(error)error.textContent=err.message||T('حاول مرة ثانية.','Please try again.');}
 finally{if(submit)submit.disabled=false;}
});
window.addEventListener('popstate',()=>{if(dialog.open)dialog.close();render();if(page==='/documents'&&query.has('doc'))viewDocument(query.get('doc'));});
render();
if(page==='/documents'&&query.has('doc'))viewDocument(query.get('doc'));
