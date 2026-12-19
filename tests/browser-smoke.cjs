// Independent black-box browser test of the app against fictional API responses.
// Run with Node.js, Playwright and Chromium installed.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const root = path.resolve(__dirname,'..');
const units = [
 {id:'DEMO0000001',displayName:'Demo country',level:1,path:'/DEMO0000001'},
 ...['North','South','East','West'].map((name,i)=>({id:'REG0000000'+i,displayName:'Demo '+name,level:2,path:'/DEMO0000001/REG0000000'+i})),
 ...['Cedar','Maple','Birch'].map((name,i)=>({id:'DIS0000000'+i,displayName:'Demo '+name+' district',level:3,path:'/DEMO0000001/REG00000000/DIS0000000'+i})),
 {id:'FAC00000000',displayName:'Demo Clinic A',level:4,path:'/DEMO0000001/REG00000000/DIS00000000/FAC00000000'}
];
const datasets=[{id:'SET00000001',displayName:'DEMO monthly reporting',periodType:'Monthly',timelyDays:5},{id:'SET00000002',displayName:'DEMO weekly surveillance',periodType:'WeeklySaturday',timelyDays:3}];
const metrics=['EXPECTED_REPORTS','ACTUAL_REPORTS','ACTUAL_REPORTS_ON_TIME','REPORTING_RATE','REPORTING_RATE_ON_TIME'];
const mime={'.html':'text/html','.js':'text/javascript','.webapp':'application/json','.svg':'image/svg+xml'};
let failLevels=false, requests=[], errors=[];
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 let answer;
 if(url.pathname.endsWith('/api/system/info'))answer={version:'2.43.2.1-fixture'};
 else if(url.pathname.endsWith('/api/dataSets'))answer={dataSets:datasets};
 else if(url.pathname.endsWith('/api/organisationUnitLevels')){
  if(failLevels){res.writeHead(404);return res.end('fixture 404')}
  answer={organisationUnitLevels:['National','Admin 1','Admin 2','Facility'].map((displayName,i)=>({displayName,level:i+1}))};
 } else if(url.pathname.endsWith('/api/organisationUnits')){
  let f=url.searchParams.get('filter');answer={organisationUnits:units.filter(u=>!f||u.level===Number(f.split(':').at(-1)))};
 } else if(url.pathname.endsWith('/api/analytics')){
  const [dx,pe,ou]=url.searchParams.getAll('dimension').map(d=>d.slice(3).split(';'));
  requests.push({dx,pe,ou});
  let rows=[];
  for(const u of ou)for(const [i,p] of pe.entries()){
   let j=Number(u.at(-1)),e=u.startsWith('REG')?100:u.startsWith('DIS')?20:1;
   let received=u.startsWith('REG')?[96,72,89,84][j]:u.startsWith('DIS')?[19,15,0][j]:1;
   let ontime=u.startsWith('REG')?[92,45,78,60][j]:u.startsWith('DIS')?[17,9,0][j]:1;
   if(i<pe.length-1&&received>0){received=Math.max(0,received-(i%4)*2);ontime=Math.min(received,Math.max(0,ontime-i%3));}
   const vals=[e,received,ontime,100*received/e,100*ontime/e];
   for(const d of dx){let k=metrics.indexOf(d.split('.').at(-1)); if(j===3&&i===0&&k===4)continue; rows.push([d,p,u,String(vals[k])]);}
  }
  answer={headers:['dx','pe','ou','value'].map(name=>({name})),rows};
 } else {
  let name=path.basename(url.pathname);let file=path.join(root,'src',name);
  if(fs.existsSync(file)&&fs.statSync(file).isFile()){res.setHeader('Content-Type',mime[path.extname(file)]||'text/plain');return res.end(fs.readFileSync(file))}
  res.writeHead(404);return res.end();
 }
 res.setHeader('Content-Type','application/json');res.end(JSON.stringify(answer))
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
  page.on('pageerror',e=>errors.push(e.message));
  const url='http://127.0.0.1:'+server.address().port+'/fixture/api/apps/reporting/index.html';
  await page.goto(url);await page.waitForFunction(()=>!document.querySelector('#run').disabled);
  assert.equal(await page.locator('#ds option').count(),2);
  assert.equal(await page.locator('#ptype').inputValue(),'Monthly');
  assert.equal(await page.locator('#length').inputValue(),'12');
  await page.selectOption('#ds',datasets[1].id);
  assert.equal(await page.locator('#ptype').inputValue(),'Weekly (Saturday)');
  assert.match(await page.locator('#period').inputValue(),/^\d{4}SatW\d+$/);
  assert.equal(await page.locator('#length').inputValue(),'52');
  await page.selectOption('#ds',datasets[0].id);
  await page.selectOption('#level','2');
  await page.click('#run');await page.waitForFunction(()=>!document.querySelector('#csv').disabled);
  assert.equal(requests.at(-1).pe.length,12);
  assert.equal(requests.at(-1).ou.length,4);
  const cards=await page.locator('#cards .metric strong').allTextContents();
  assert.deepEqual(cards,['400','341','275','85.3%','68.8%','59','66']);
  assert.equal(await page.locator('#body tr').count(),4);
  assert.equal(await page.locator('#heat td.na').count(),0); // missing timeliness only
  await page.selectOption('#heatMetric','time');assert.equal(await page.locator('#heat td.na').count(),1);
  await page.selectOption('#heatMetric','comp');
  assert.match(await page.locator('#watch').innerText(),/Demo South/);
  await page.getByRole('button',{name:'Missing',exact:true}).click();
  assert.match(await page.locator('#body tr').first().innerText(),/Demo North/);
  const downloadPromise=page.waitForEvent('download');await page.click('#csv');const download=await downloadPromise;
  assert.match(download.suggestedFilename(),/\.csv$/);
  const csv=fs.readFileSync(await download.path(),'utf8');assert.match(csv,/Demo North/);assert.match(csv,/Punctuality/);
  // Screenshots always include a prominent fictional-data banner, never live data.
  const shots=path.join(root,'docs','screenshots');
  await page.evaluate(()=>{const b=document.createElement('div');b.textContent='DEMONSTRATION ONLY • Synthetic API fixture • No real surveillance data';b.style='background:#fff1cc;color:#705000;padding:12px 24px;font:600 15px system-ui';document.body.prepend(b);});
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:path.join(shots,'01-overview.png')});
  async function capture(selector,name){
   const el=page.locator(selector);await el.evaluate(e=>{let b=document.createElement('div');b.className='demo-capture';b.textContent='DEMONSTRATION ONLY • Synthetic data';b.style='color:#705000;background:#fff1cc;padding:10px;margin-bottom:12px;font-weight:600';e.prepend(b)});
   await el.screenshot({path:path.join(shots,name)});await el.locator('.demo-capture').evaluate(e=>e.remove());
  }
  await capture('section:has(#chart)','02-trend.png');
  await capture('section:has(#heat)','04-heatmap.png');
  await capture('section:has(#watch)','05-watchlist.png');
  await page.getByRole('button',{name:'Demo North',exact:true}).click();
  await page.waitForFunction(()=>!document.querySelector('#csv').disabled);
  assert.equal(await page.locator('#level').inputValue(),'3');
  assert.equal(requests.at(-1).ou.length,3);
  assert.match(await page.locator('#watch').innerText(),/Silent for 12 periods/);
  await capture('section:has(#body)','03-admin2.png');
  await page.click('#back');await page.waitForFunction(()=>!document.querySelector('#csv').disabled);
  assert.equal(await page.locator('#level').inputValue(),'2');
  await page.fill('#compTarget','95');await page.locator('#compTarget').blur();
  assert.equal(await page.locator('#compTarget').inputValue(),'95');
  await page.selectOption('#ds',datasets[1].id);
  assert.equal(await page.locator('#compTarget').inputValue(),'90');
  await page.selectOption('#ds',datasets[0].id);
  assert.equal(await page.locator('#compTarget').inputValue(),'95');
  await page.selectOption('#ds',datasets[1].id);assert.equal(await page.locator('#body tr').count(),0);
  await page.click('#run');await page.waitForFunction(()=>!document.querySelector('#csv').disabled);
  assert.equal(requests.at(-1).pe.length,52);
  assert.ok(requests.at(-1).pe.every(p=>/^\d{4}SatW\d+$/.test(p)));
  failLevels=true;await page.reload();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('HTTP 404'));
  assert.equal(await page.locator('#ds option').count(),2);assert.ok(await page.locator('#run').isDisabled());
  assert.deepEqual(errors,[]);
  console.log('PASS: metadata, monthly/weekly switching, weighted counts/rates, sorting, missing-vs-zero, watchlist, drill-down/back, target persistence, CSV, API 404 handling, 5 synthetic screenshots; no browser page errors.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
