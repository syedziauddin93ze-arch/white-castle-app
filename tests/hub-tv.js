const {chromium,devices}=require('playwright');
const [,, port, tag]=process.argv; // node tests/hub-tv.js <port> <tag>
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await (await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'})).newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(`http://localhost:${port}/?q=2#hub`);await p.waitForTimeout(3500);
 await p.evaluate(()=>[...document.querySelectorAll('.apt-chips button')].find(b=>b.textContent==='TV').click());await p.waitForTimeout(1500);
 const noAuto=await p.evaluate(()=>document.querySelectorAll('#aptSheet iframe').length);
 const bad=await p.evaluate(()=>{const i=document.querySelector('#aptSheet input');i.value='https://www.youtube.com/@name';[...document.querySelectorAll('#aptSheet button')].find(b=>/Play/.test(b.textContent)).click();return document.getElementById('aptSheet').innerText.includes('Handle links')});
 const src=await p.evaluate(()=>{const i=document.querySelector('#aptSheet input');i.value='https://youtu.be/dQw4w9WgXcQ';[...document.querySelectorAll('#aptSheet button')].find(b=>/Play/.test(b.textContent)).click();const f=document.querySelector('#aptSheet iframe');return f&&f.src});
 await p.screenshot({path:`/tmp/shots/${tag}-tv.png`});
 await p.evaluate(()=>APT.sheet.close());
 const after=await p.evaluate(()=>document.querySelectorAll('iframe').length);
 console.log(JSON.stringify({noAuto,bad,src,afterClose:after,errs}));await b.close();
})();
