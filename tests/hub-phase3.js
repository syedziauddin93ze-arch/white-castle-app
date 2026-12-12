const {chromium,devices}=require('playwright');
const [,, port, tag, ...zs]=process.argv; // node tests/hub-phase3.js <port> <tag> zoneName...
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await (await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'})).newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/slate_tag/.test(r.url()))errs.push(r.status()+' '+r.url())});
 await p.goto(`http://localhost:${port}/?q=2#hub`);await p.waitForTimeout(3500);
 for(const z of zs){
  await p.evaluate(n=>[...document.querySelectorAll('.apt-chips button')].find(b=>b.textContent===n).click(),z);await p.waitForTimeout(3500);
  await p.screenshot({path:`/tmp/shots/${tag}-${z.replace(/\W/g,'')}-sheet.png`});await p.evaluate(()=>{const s=document.getElementById('aptSheet');if(s)s.style.display='none'});
  await p.waitForTimeout(300);
  await p.screenshot({path:`/tmp/shots/${tag}-${z.replace(/\W/g,'')}.png`});
  await p.evaluate(()=>{const s=document.getElementById('aptSheet');if(s)s.style.display=''});
 }
 console.log(JSON.stringify({errs}));await b.close();
})();
