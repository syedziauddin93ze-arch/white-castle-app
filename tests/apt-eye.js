const {chromium,devices}=require('playwright');
const [,, port, tag, ...views]=process.argv; // node tests/apt-eye.js <port> <tag> yaw[,pitch] ... or tap:objId
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await (await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'})).newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errs.push(m.text())});
 await p.goto(`http://localhost:${port}/?q=2`,{waitUntil:'load'});await p.waitForTimeout(9000);
 await p.evaluate(()=>{location.hash='#hub'});await p.waitForTimeout(9000);
 let i=0;
 for(const v of views){i++;
  if(v.startsWith('tap:')){await p.evaluate(id=>APT.hub.tap(id),v.slice(4));}
  else if(v==='wait'){await p.waitForTimeout(3000);}
  else if(v==='hide'){await p.evaluate(()=>APT.sheet.close());}
  else if(v==='dbg'){console.log(await p.evaluate(()=>APT.hub.dbg()));}
  else if(v==='back'){await p.click('.apt-back');}
  else{const [y,pi]=v.split(',').map(Number);await p.evaluate(([y,pi])=>APT.hub.set(y,pi),[y,pi||0]);}
  await p.waitForTimeout(v.startsWith('tap:')?4500:3500);await p.screenshot({path:`/tmp/shots/${tag}-${i}-${v.replace(/\W/g,'_')}.png`});
 }
 console.log(JSON.stringify({on:await p.evaluate(()=>APT.hub.isOpen()),errs}));await b.close();
})();
