const {chromium,devices}=require('playwright');
const fs=require('fs');
const [,, port, tag]=process.argv; // usage: node tests/smoke.js <port> <tag>  (serve the repo root on <port> first)
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
 const p=await ctx.newPage();
 const errs=[],fails=[];
 p.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
 p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
 p.on('requestfailed',r=>fails.push(r.url()));
 p.on('response',r=>{if(r.status()>=400)fails.push(r.status()+' '+r.url())});
 await p.goto(`http://localhost:${port}/?q=2`,{waitUntil:'load'});
 await p.waitForTimeout(9000);
 const out={};
 const info=async()=>p.evaluate(()=>({T:window.__T&&{built:__T.built,failed:__T.failed,on:__T.on,stats:__T.stats&&__T.stats()},globals:Object.keys(window).length,dom:document.getElementsByTagName('*').length,view:document.body.className+'|'+document.documentElement.className}));
 out.home=await info();
 await p.screenshot({path:`/tmp/shots/${tag}-1-home.png`});
 // open pantry via hash
 await p.evaluate(()=>{location.hash='#pantry'});
 await p.waitForTimeout(9000);
 out.pantry=await info();
 await p.screenshot({path:`/tmp/shots/${tag}-2-pantry.png`});
 await p.evaluate(()=>{location.hash='#pantry-left'});
 await p.waitForTimeout(4000);
 await p.screenshot({path:`/tmp/shots/${tag}-3-left.png`});
 await p.evaluate(()=>{location.hash='#fridge'});
 await p.waitForTimeout(7000);
 out.fridge=await info();
 await p.screenshot({path:`/tmp/shots/${tag}-4-fridge.png`});
 out.errs=errs;out.fails=fails;
 fs.writeFileSync(`/tmp/shots/${tag}.json`,JSON.stringify(out,null,1));
 console.log(JSON.stringify(out,null,1).slice(0,3000));
 await b.close();
})();
