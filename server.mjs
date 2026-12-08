import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {makeService} from './api/pools.mjs';
try{process.loadEnvFile('.env')}catch(e){if(e.code!=='ENOENT')throw e}
const service=makeService({publicData:process.env.LDN_PUBLIC_DATA==='1'});
const routes={'/':'index.html','/app.js':'app.js','/style.css':'style.css','/snapshot.json':'snapshot.json'};
const types={'index.html':'text/html; charset=utf-8','app.js':'text/javascript; charset=utf-8','style.css':'text/css; charset=utf-8','snapshot.json':'application/json'};
const server=createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(req.method!=='GET'){res.writeHead(405,{'Allow':'GET'});return res.end('GET only');}
 if(pathname==='/api/pools'){const r=await service.load();res.writeHead(r.status,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify(r.body));}
 if(!Object.hasOwn(routes,pathname)){res.writeHead(404);return res.end('Not found');}
 try{const file=routes[pathname],data=await readFile(new URL('./public/'+file,import.meta.url));res.writeHead(200,{'Content-Type':types[file]});res.end(data);}catch{res.writeHead(404);res.end('Not found');}
});
server.listen(Number(process.env.PORT||3000),'127.0.0.1',()=>console.log('LDN dashboard available at http://127.0.0.1:'+server.address().port));
