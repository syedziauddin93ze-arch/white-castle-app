const {chromium,devices}=require('playwright');
const [,, port, tag]=process.argv; // node tests/hub-smoke.js <port> <tag>
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await (await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'})).newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});await p.goto(`http://localhost:${port}/?q=2`);await p.waitForTimeout(5000);
 await p.evaluate(()=>document.getElementById('aptBtn').click());await p.waitForTimeout(1500);
 await p.screenshot({path:`/tmp/shots/${tag}-hub1.png`});
 const open1=await p.evaluate(()=>APT.hub.isOpen());
 await p.click('.apt-chips button:nth-child(5)');await p.waitForTimeout(2000);
 await p.screenshot({path:`/tmp/shots/${tag}-hub2.png`});
 const sheet=await p.evaluate(()=>({open:APT.sheet.isOpen(),cards:document.querySelectorAll('#aptSheet [dir=rtl]').length}));
 await p.click('.apt-back');await p.waitForTimeout(1200);
 const sheetClosed=!(await p.evaluate(()=>APT.sheet.isOpen()));
 await p.click('.apt-back');await p.waitForTimeout(800);
 const closed=await p.evaluate(()=>({hub:APT.hub.isOpen(),hash:location.hash}));
 await p.evaluate(()=>{location.hash='#hub'});await p.waitForTimeout(1500);const reopen=await p.evaluate(()=>APT.hub.isOpen());await p.screenshot({path:`/tmp/shots/${tag}-hub3.png`});console.log(JSON.stringify({reopen,open1,sheet,sheetClosed,closed,errs}));await b.close();
})();
