import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const site=path.join(root,'site');
const pages=['index.html','california-barber-exam-practice-test.html','barber-exam-study-guide.html','barber-exam-flashcards.html'];
for(const name of pages){
 const html=fs.readFileSync(path.join(site,name),'utf8');
 const route=name==='index.html'?'/':'/'+name.replace(/\.html$/,'');
 assert(html.includes('https://barberboard.handsinthesmoke.com'+route),name+' canonical');
 assert(html.includes('name="bb-ga4" content="G-NL9GYFWKLF"'),name+' HITS analytics');
 assert(!html.includes('G-70T64FSQ4Z'),name+' old measurement ID');
 for(const script of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/\bsrc\s*=|application\/(?:ld\+)?json/i.test(script[1]))new vm.Script(script[2],{filename:name});
}
const xml=fs.readFileSync(path.join(site,'sitemap.xml'),'utf8');assert(xml.startsWith('<?xml'));assert.equal((xml.match(/<loc>/g)||[]).length,4);assert(!xml.includes('/vault'));
assert(fs.readFileSync(path.join(site,'robots.txt'),'utf8').includes('Disallow: /vault'));
assert(!fs.existsSync(path.join(site,'_worker.js')),'Never put the compiled private worker in tracked public source');
const manifest=JSON.parse(fs.readFileSync(path.join(site,'manifest.webmanifest')));
for(const icon of manifest.icons)assert(fs.existsSync(path.join(site,icon.src.replace(/^\//,''))));
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
for(const file of [...walk(path.join(root,'src')),...walk(path.join(root,'tools')),...walk(path.join(root,'tests')),path.join(site,'assets/public-analytics.js'),path.join(site,'assets/study-entry.js'),path.join(site,'sw.js')].filter(f=>/\.(?:mjs|cjs|js)$/.test(f))){const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8',shell:false});assert.equal(result.status,0,result.stderr);}
console.log(JSON.stringify({status:'passed',publicPages:4,sitemapUrls:4,syntax:true,privateCompiledWorkerExcluded:true,productionModified:false}));
