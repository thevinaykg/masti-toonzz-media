const {chromium}=require('playwright');const fs=require('fs');
const [,, wi, wn]=process.argv;const TOTAL=480;
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const p=await b.newPage({viewport:{width:720,height:1280}});
 await p.goto('http://localhost:8123/index.html');await p.waitForFunction('window.ready',null,{timeout:60000});
 if(+wi===0){fs.writeFileSync('timeline.json',JSON.stringify(await p.evaluate(()=>window.setup())));}
 for(let f=+wi;f<TOTAL;f+=+wn){await p.evaluate(f=>window.renderFrame(f),f);await p.screenshot({path:`frames/${String(f).padStart(4,'0')}.png`});}
 await b.close();})();
