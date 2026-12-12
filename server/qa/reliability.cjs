const assert=require('node:assert/strict');
const {setTimeout:pause}=require('node:timers/promises');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=new URL(process.env.ATHAR_URL||'http://127.0.0.1:3000').origin;
const endpoint=origin+'/api/assistant';
const dialogue=['كيف اجدد هويتي؟','مفقودة','قطاع غزة','كم الرسوم؟','شو الأوراق المطلوبة؟'];
const reports=[];

async function run(browser,fault){
 const ctx=await browser.newContext({locale:'ar-PS'});
 const calls=[],errors=[];
 let applicationResult,failOnce=fault||null;
 await ctx.route(origin+'/**',async route=>{
  const request=route.request();
  const api=request.url()===endpoint&&request.method()==='POST';
  const headers=await request.allHeaders();
  for(const name of ['content-length','host','accept-encoding','connection'])delete headers[name];
  let body=request.postDataBuffer();
  if(api){
   const payload=JSON.parse(body);payload.trace=true;body=JSON.stringify(payload);
   calls.push(payload);
   if(calls.length===2&&failOnce){
    const failure=failOnce;failOnce=null;
    if(failure==='offline')return route.abort('internetdisconnected');
    if(failure==='rapid')await pause(650);
    else if(failure==='schema')return route.fulfill({status:200,json:{route:{}}});
    else return route.fulfill({status:Number(failure),
     ...(failure==='429'?{headers:{'retry-after':'1'},json:{error:'busy'}}:{contentType:'text/html',body:'<p>Gateway error</p>'})});
   }
  }
  const response=await fetch(request.url(),{method:request.method(),headers,...(body?{body}:{}),signal:AbortSignal.timeout(26_000)});
  if(api)applicationResult=await response.clone().json();
  const responseHeaders={'content-type':response.headers.get('content-type')||'application/octet-stream'};
  const retry=response.headers.get('retry-after');
  if(retry)responseHeaders['retry-after']=retry;
  await route.fulfill({status:response.status,headers:responseHeaders,body:Buffer.from(await response.arrayBuffer())});
 });
 try{
  const page=await ctx.newPage();
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin+'/assistant/',{waitUntil:'domcontentloaded'});
  const field=page.locator('[name=message]');
  const answers=page.locator('.assistant-response');
  const retryButton=page.locator('[data-act=retry-chat]');
  const userMessages=page.locator('.chat-message.is-user');
  const elapsed=[];
  for(const [index,q] of (fault?dialogue.slice(0,2):dialogue).entries()){
   const before=performance.now();
   await field.fill(q);await field.press('Enter');
   if(index===1&&fault==='rapid'){
    await field.fill('هذا نص جديد');
    await field.press('Enter');
   }else if(index===1&&fault){
    await retryButton.waitFor();
    const guidance=await retryButton.locator('../..').innerText();
    assert.match(guidance,/رسالتك محفوظة/u);
    const expected={offline:/اتصال الإنترنت/,429:/المحاولات كثيرة/,500:/غير متاحة/,502:/غير متاحة/,504:/تأخّر الرد/,schema:/غير مكتمل/}[fault];
    assert.match(guidance,expected);
    if(fault==='429')await pause(1100);
    await retryButton.click();
   }
   await answers.nth(index).waitFor({timeout:12000});
   elapsed.push(Math.round(performance.now()-before));
   assert.equal(await userMessages.count(),index+1);
   assert.equal(applicationResult.trace.generationCalls,0);
   if(index===1){
    assert.equal(applicationResult.route.pending,'jurisdiction');
    assert.match(await answers.nth(index).innerText(),/بدل فاقد.*وين بدك/su);
    if(fault==='rapid'){assert.equal(await field.inputValue(),'هذا نص جديد');assert.equal(calls.length,2);}
    else if(fault){
     assert.equal(calls.length,3);
     assert.equal(calls[1].requestId,calls[2].requestId);
     assert.deepEqual(calls[1].context,calls[2].context);
    }
   }
   if(index>=2)assert.equal(applicationResult.route.jurisdiction,'gaza');
  }
  assert.deepEqual(errors,[]);
  reports.push({scenario:fault||'exact_dialogue',elapsedMs:elapsed,requests:calls.length,budgetScope:applicationResult.trace.budgetScope});
 }finally{await ctx.close();}
}
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
  await run(browser,null);
  for(const fault of ['429','500','502','504','schema','offline','rapid'])await run(browser,fault);
  console.log(JSON.stringify(reports,null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
