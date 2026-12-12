// Renders the living area in 3 art directions. node tests/style-lab.js <port> <tag>
const {chromium,devices}=require('playwright');
const [,, port, tag]=process.argv;
const L='polyhaven_',lite=n=>`${L}${n}_lite.glb`,ph=n=>`ph/${n}/${n}.gltf`;
const R=Math.PI;
const styles={
 riad:{floor:{tex:'tex/tile/Tiles009_Color.jpg',tint:0xc9703a,rep:3},wall:0xe3b98f,dado:0x2f7a78,
  props:[
   {f:ph('painted_wooden_sofa'),x:-3.3,z:6.2,ry:-R/2,s:2.0,obj:'sofa'},
   {f:ph('round_wooden_table_01'),x:-4.7,z:6.2,s:0.7,obj:'sofa'},
   {f:ph('brass_diya_lantern'),x:-4.7,z:6.2,y:0.55,s:0.3},
   {f:ph('chinese_screen_panels'),x:-6.25,z:5.0,ry:R/2,s:2.3},
   {f:ph('chinese_cabinet'),x:-6.1,z:7.8,ry:R/2,s:1.8},
   {f:ph('lantern_chandelier_01'),x:-4.7,z:6.2,y:2.1,s:0.9},
   {f:ph('brass_vase_02'),x:-3.2,z:4.7,s:0.5},
   {f:'proc_persian_red_large.glb',x:-4.7,z:6.2,y:0.005,s:3.4},
   {kind:'calig',x:-6.3,z:6.4,y:1.9,ry:R/2,w:0.55}]},
 minimal:{floor:{tex:'tex/hardwood2_diffuse.jpg',tint:0xb07a4c,rep:4},wall:0xf2eadb,dado:0xf2eadb,
  props:[
   {f:lite('sofa_three-seat'),x:-3.3,z:6.2,ry:R/2,s:2.2,obj:'sofa'},
   {f:lite('table_coffee-round'),x:-4.7,z:6.2,s:0.9,obj:'sofa'},
   {f:lite('chair_lounge-midcentury'),x:-5.2,z:4.4,ry:-0.5,s:0.85,obj:'sofa'},
   {f:lite('light_pendant-modern'),x:-4.7,z:6.2,y:2.2,s:1.0},
   {f:lite('plant_floor-tall'),x:-6.0,z:8.3,s:1.6},
   {f:lite('decor_vase-brass'),x:-4.7,z:6.2,y:0.4,s:0.28},
   {kind:'calig',x:-6.33,z:6.2,y:1.55,ry:R/2,w:1.1,text:'ٱللَّهُ'},
   {kind:'calig',x:-6.33,z:4.9,y:1.55,ry:R/2,w:0.5}]},
 desi:{floor:{tex:'tex/hardwood2_diffuse.jpg',tint:0x6a3c20,rep:4},wall:0xdca64a,dado:0x3d2412,
  props:[
   {f:ph('vintage_day_bed'),x:-3.4,z:6.2,ry:-R/2,s:2.1,obj:'sofa'},
   {f:lite('decor_pillows'),x:-3.4,z:6.2,y:0.4,ry:-R/2,s:0.5,obj:'sofa'},
   {f:ph('small_wooden_table_01'),x:-4.8,z:6.2,s:0.6,obj:'sofa'},
   {f:ph('brass_vase_02'),x:-4.8,z:6.2,y:0.5,s:0.35},
   {kind:'jharokha',x:-6.3,z:6.2,ry:R/2,w:1.1,h:1.9},
   {f:ph('chinese_cabinet'),x:-6.1,z:8.2,ry:R/2,s:1.8},
   {f:ph('vintage_oil_lamp'),x:-6.0,z:8.2,y:1.0,s:0.3},
   {f:ph('lantern_chandelier_01'),x:-4.7,z:6.2,y:2.1,s:0.9},
   {f:'proc_persian_navy_medium.glb',x:-4.7,z:6.2,y:0.005,s:3.4},
   {kind:'calig',x:-5.0,z:4.0,y:1.7,ry:0,w:0.6}]}
};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const name of Object.keys(styles)){
  const st=styles[name];
  const p=await (await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(`http://localhost:${port}/?q=2`,{waitUntil:'load'});await p.waitForTimeout(9000);
  await p.evaluate(([st])=>{
    const keep=APT.props.filter(it=>!(it.x<-2&&it.z>3.9&&it.z<8.9&&it.kind!=='door'));
    APT.props=keep.concat(st.props);
  },[st]);
  await p.evaluate(()=>{location.hash='#hub'});await p.waitForTimeout(9000);
  await p.evaluate(([st])=>{
    const T=new THREE.TextureLoader();
    APT.hub.areas().traverse(o=>{ if(!o.material||!o.material.map) return; const m=o.material;
      const u=o.geometry.parameters||{}; const y=o.position.y, isFloor=o.rotation.x<-1;
      if(isFloor&&o.position.x<-2&&o.position.z<9){const t=T.load(st.floor.tex);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(st.floor.rep,st.floor.rep);t.encoding=THREE.sRGBEncoding;m.map=t;m.color.setHex(st.floor.tint);m.needsUpdate=true;}
      else if(!isFloor&&o.position.x<-2.5&&o.position.z>3&&o.position.z<9.5){ m.color.setHex(o.position.y>1.0?st.wall:st.dado); m.needsUpdate=true; }
    });
  },[st]);
  await p.evaluate(()=>APT.hub.pos(-1.9,1.55,4.1,3*Math.PI/4,-0.12));
  await p.waitForTimeout(6000);
  await p.screenshot({path:`/tmp/shots/${tag}-${name}.png`});
  console.log(name,JSON.stringify(errs));await p.close();
 }
 await b.close();
})();
