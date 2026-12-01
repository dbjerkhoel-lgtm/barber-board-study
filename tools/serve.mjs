import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../site');
const host=process.argv.find(a=>a.startsWith('--host='))?.slice(7)||'127.0.0.1';
const port=Number(process.env.PORT||8850);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
http.createServer((req,res)=>{
 let route;try{route=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400).end();return;}
 if(!['GET','HEAD'].includes(req.method)||/^\/(?:vault(?:\/|$)|_vault-auth(?:\/|$))/.test(route)||route.includes('\\')||route.split('/').some(p=>p.startsWith('.'))){res.writeHead(403).end('Not available in the public preview.');return;}
 let file=path.resolve(root,'.'+route);
 if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403).end();return;}
 if(route==='/')file=path.join(root,'index.html');
 else if(!path.extname(route)&&fs.existsSync(file+'.html'))file+='.html';
 if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end('Page not found.');return;}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
 if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);
}).listen(port,host,()=>console.log('Barber Board public preview: http://'+host+':'+port+'/'));
