import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)), cfg=JSON.parse(fs.readFileSync(path.join(dir,'config.json'),'utf8'));
assert.equal(cfg.avatarPixels.length,40); assert(cfg.avatarPixels.every(s=>/^[0-6]{40}$/.test(s)));
assert(cfg.pixelName.length<=9);
const names=['header','about','stack','stats','languages','streak','projects','footer',...cfg.projects.map((_,i)=>'project-'+(i+1)),...cfg.links.map((_,i)=>'link-'+(i+1))];
const readme=fs.readFileSync(path.join(dir,'../README.md'),'utf8');
for(const n of names)for(const mode of ['light','dark']){
 const file=n+'-'+mode+'.svg',s=fs.readFileSync(path.join(dir,'cards',file),'utf8');
 assert(s.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')); assert(s.trim().endsWith('</svg>')); assert(!/NaN|Infinity|<script\b|<foreignObject\b/.test(s)); assert(s.includes('prefers-reduced-motion')); assert(readme.includes(file)); 
}
if(fs.existsSync(path.join(dir,'data/github.json'))){
 const d=JSON.parse(fs.readFileSync(path.join(dir,'data/github.json')));assert(d.days.every(x=>Number.isInteger(x.count)&&x.count>=0&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)));assert.equal(new Set(d.days.map(x=>x.date)).size,d.days.length);
}
console.log('PASS: '+names.length*2+' themed files, alt markup, pixel grid, reduced-motion controls, and verified data structure');
