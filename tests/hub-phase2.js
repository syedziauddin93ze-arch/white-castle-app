const {chromium,devices}=require('playwright');
const [,, port, tag]=process.argv; // node tests/hub-phase2.js <port> <tag>
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await (await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'})).newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(`http://localhost:${port}/?q=2#hub`);await p.waitForTimeout(4000);
 const chip=n=>p.evaluate(n=>[...document.querySelectorAll('.apt-chips button')].find(b=>b.textContent===n).click(),n);
 await chip('Prayer corner');await p.waitForTimeout(1500);
 const times=await p.evaluate(()=>document.querySelector('#aptSheet').innerText.slice(0,260));
 await p.screenshot({path:`/tmp/shots/${tag}-prayer.png`});
 await chip('Gym');await p.waitForTimeout(3000);
 const g1=await p.evaluate(()=>document.querySelectorAll('#aptSheet li, #aptSheet [class*=row]').length);
 await p.screenshot({path:`/tmp/shots/${tag}-gym.png`});
 await p.evaluate(()=>{const r=document.querySelector('#aptSheet [class*=row]');if(r)r.click()});await p.waitForTimeout(800);
 await p.screenshot({path:`/tmp/shots/${tag}-gym2.png`});
 console.log(JSON.stringify({times,g1,errs}));await b.close();
})();
