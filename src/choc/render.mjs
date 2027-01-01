import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright');import http from 'http';import fs from 'fs';import path from 'path';
const [,, out, f0, f1, fps='30'] = process.argv;
const root=path.resolve('.');const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript'};
const srv=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});s.end(d)})}).listen(0);
const port=srv.address().port;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:720,height:1280}});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto(`http://localhost:${port}/index.html`);await pg.waitForFunction('window.ready');
fs.mkdirSync(out,{recursive:true});
for(let f=+f0;f<+f1;f++){await pg.evaluate(t=>window.setFrame(t),f/+fps);await pg.screenshot({path:`${out}/${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:94});}
if(process.env.STROKES){fs.writeFileSync('info.json',JSON.stringify(await pg.evaluate('window.info')))}
await b.close();srv.close();
