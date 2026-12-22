import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dir=path.join(root,'profile');
const C=JSON.parse(fs.readFileSync(path.join(dir,'config.json'),'utf8'));
const ICONS=JSON.parse(fs.readFileSync(path.join(dir,'icons.json'),'utf8'));
const dataPath=fs.existsSync(path.join(dir,'data/github.json'))?path.join(dir,'data/github.json'):path.join(dir,'snapshot.json');
const D=fs.existsSync(dataPath)?JSON.parse(fs.readFileSync(dataPath,'utf8')):{};
const cards=path.join(dir,'cards'); fs.mkdirSync(cards,{recursive:true});
const E=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const themes={
 dark:{bg:'#101216',panel:'#191c22',line:'#36323c',text:'#f8edf0',muted:'#b9aab2',accent:'#ff667c',pixel:['#211f26','#40262f','#71333f','#b83950','#ed4b65'],portrait:['#19171c','#38252d','#63313c','#9b3d50','#d65067','#f78c99','#ffe1dc'],soft:'#24212a'},
 light:{bg:'#fff8f7',panel:'#fff0ee',line:'#e4c7ca',text:'#26191d',muted:'#75565e',accent:'#bc2747',pixel:['#f3e1e2','#efb5bf','#de7d91','#ce3a59','#9a1f3a'],portrait:['#47232d','#67313d','#9c3b50','#c75e71','#e88c9a','#f6bac2','#ffede9'],soft:'#f5e4e5'}
};
const glyph={
 A:['01110','10001','10001','11111','10001','10001','10001'],
 N:['10001','11001','10101','10011','10001','10001','10001'],
 S:['01111','10000','10000','01110','00001','00001','11110'],
 H:['10001','10001','10001','11111','10001','10001','10001'],
 U:['10001','10001','10001','10001','10001','10001','01110'],
 M:['10001','11011','10101','10101','10001','10001','10001'],
 R:['11110','10001','10001','11110','10100','10010','10001'],
 Y:['10001','10001','01010','00100','00100','00100','00100'],
 B:['11110','10001','10001','11110','10001','10001','11110'],
 C:['01111','10000','10000','10000','10000','10000','01111'],
 D:['11110','10001','10001','10001','10001','10001','11110'],
 E:['11111','10000','10000','11110','10000','10000','11111'],
 F:['11111','10000','10000','11110','10000','10000','10000'],
 G:['01111','10000','10000','10111','10001','10001','01111'],
 I:['11111','00100','00100','00100','00100','00100','11111'],
 J:['00111','00010','00010','00010','00010','10010','01100'],
 K:['10001','10010','10100','11000','10100','10010','10001'],
 L:['10000','10000','10000','10000','10000','10000','11111'],
 O:['01110','10001','10001','10001','10001','10001','01110'],
 P:['11110','10001','10001','11110','10000','10000','10000'],
 Q:['01110','10001','10001','10001','10101','10010','01101'],
 T:['11111','00100','00100','00100','00100','00100','00100'],
 V:['10001','10001','10001','10001','10001','01010','00100'],
 W:['10001','10001','10001','10101','10101','11011','10001'],
 X:['10001','10001','01010','00100','01010','10001','10001'],
 Z:['11111','00001','00010','00100','01000','10000','11111'],
 ' ':Array(7).fill('00000')
};
const fmt=n=>Number.isFinite(n)?n.toLocaleString('en-US'):'—';
const dateLabel=s=>s?new Date(s+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}):'—';
const txt=(x,y,s,size,fill,opts='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" '+opts+'>'+E(s)+'</text>';
const sq=(x,y,size,fill,cls='',delay=0,rx=2)=>'<rect x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" rx="'+rx+'" fill="'+fill+'"'+(cls?' class="'+cls+'" style="--d:'+delay.toFixed(2)+'s"':'')+'/>';
const rect=(x,y,w,h,fill,stroke='none',rx=14)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'"/>';
const line=(x1,y1,x2,y2,stroke,width=2)=>'<path d="M'+x1+' '+y1+'H'+x2+'V'+y2+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round"/>';
const group=(s,delay=0,cls='reveal')=>'<g class="'+cls+'" style="--d:'+delay.toFixed(2)+'s">'+s+'</g>';
function shell(w,h,title,t,body,desc=title) {
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+E(desc)+'"><title>'+E(title)+'</title><desc>'+E(desc)+'</desc><style>text{font-family:ui-monospace,SFMono-Regular,Consolas,Liberation Mono,monospace;font-weight:500}.reveal,.drop,.flip{animation:show 12s infinite;animation-delay:var(--d,0s);transform-box:fill-box;transform-origin:center}.drop{animation-name:drop}.flip{animation-name:flip}.streak{animation:glow 12s infinite;animation-delay:var(--d,0s)}@keyframes show{0%{opacity:.08}12%,86%{opacity:1}94%{opacity:.08}100%{opacity:.08}}@keyframes drop{0%{opacity:.08;transform:translateY(-22px)}12%,86%{opacity:1;transform:translateY(0)}94%,100%{opacity:.08;transform:translateY(8px)}}@keyframes flip{0%{opacity:.08;transform:scaleX(.05)}12%,86%{opacity:1;transform:scaleX(1)}94%,100%{opacity:.08;transform:scaleX(.05)}}@keyframes glow{0%,100%{opacity:0}14%,83%{opacity:1}92%{opacity:0}}@media(prefers-reduced-motion:reduce){.reveal,.drop,.flip,.streak{animation:none!important;opacity:1!important;transform:none!important}}</style>'+rect(1,1,w-2,h-2,t.bg,t.line,22)+body+'</svg>\n';
}
function heading(t, n, title, sub, w=1280) {
 return sq(32,29,15,t.accent)+txt(60,44,title,23,t.text,'font-weight="700"')+txt(w-32,44,n,18,t.muted,'text-anchor="end"')+(sub?txt(33,79,sub,18,t.muted):'');
}
function header(t) {
 let s=rect(30,30,385,385,t.panel,t.line,20),x=42,y=42;
 const pix=C.avatarPixels??[];
 for(let r=0;r<40;r++){let row='';for(let c=0;c<40;c++){const v=Number(pix[r]?.[c]??0);row+=sq(x+c*9,y+r*9,7.7,t.portrait[v]??t.portrait[0],'',0,1.3)}s+=group(row,r*.019);}
 const name=C.pixelName.toUpperCase().slice(0,9), pitch=Math.min(15,Math.floor(746/(name.length*6-1))), x0=458,y0=95;
 s+=txt(458,58,'@'+C.username,23,t.muted);
 for(let r=0;r<7;r++)for(let c=0;c<name.length*6-1;c++){
  const ch=name[Math.floor(c/6)], on=c%6<5&&(glyph[ch]??glyph[' '])[r][c%6]==='1';
  s+=sq(x0+c*pitch,y0+r*pitch,pitch-2,t.pixel[0],'',0,2);
  if(on)s+=sq(x0+c*pitch,y0+r*pitch,pitch-2,t.accent,'reveal',c*.024+r*.022,2);
 }
 s+=txt(458,238,C.name,30,t.text,'font-weight="700"')+txt(458,281,C.role,25,t.accent)+txt(458,321,C.subtitle,20,t.text)+txt(458,367,C.tagline,20,t.muted)+line(458,390,1240,390,t.line,1);
 s+=txt(458,423,'DATA  /  BI  /  CLOUD & DEVOPS',19,t.muted);
 return shell(1280,452,C.name,t,s,C.name+' — '+C.role+'. '+C.tagline);
}
function about(t){
 let s=heading(t,'git log --graph','About me','A journey through data, tools and learning.');
 s+=line(53,112,53,439,t.line,4);
 for(const [i,a] of C.about.entries()){
  const y=124+i*87,hash=createHash('sha1').update(a.message).digest('hex').slice(0,7);
  let row=sq(43,y-12,20,t.accent,'',0,4)+txt(81,y,hash,18,t.accent)+txt(202,y,a.message,25,t.text,'font-weight="700"')+txt(202,y+30,a.detail,18,t.muted)+txt(1244,y,a.date,17,t.muted,'text-anchor="end"');
  if(i===0)row+=txt(81,y+31,'HEAD',15,t.accent);
  s+=group(row,i*.24);
 }
 return shell(1280,462,'About me',t,s,C.bio+' '+C.focus);
}
function toolMark(name,mark,x,y,t,color){
 if(ICONS[name])return '<g transform="translate('+x+' '+y+') scale(1.42)" fill="'+(name==='GitHub'?t.text:color)+'">'+ICONS[name].map(d=>'<path d="'+E(d)+'"/>').join('')+'</g>';
 const stroke=t.text;
 if(name==='SQL')return '<g transform="translate('+x+' '+y+')" stroke="'+stroke+'" stroke-width="2.6" fill="none"><ellipse cx="17" cy="6" rx="14" ry="5"/><path d="M3 6v21c0 7 28 7 28 0V6M3 16c0 7 28 7 28 0"/></g>';
 if(name==='Excel')return '<g transform="translate('+x+' '+y+')" stroke="'+color+'" fill="none" stroke-width="2.6"><rect x="3" y="3" width="28" height="28" rx="4"/><path d="M17 3v28M3 13h28M3 23h28"/></g>';
 if(name==='Power BI')return '<g transform="translate('+x+' '+y+')" fill="'+color+'"><rect x="3" y="18" width="7" height="14" rx="2"/><rect x="13" y="10" width="7" height="22" rx="2"/><rect x="23" y="2" width="7" height="30" rx="2"/></g>';
 if(name==='AWS')return '<g transform="translate('+x+' '+y+')" fill="none" stroke="'+color+'" stroke-width="3"><path d="M7 24c-9 0-9-13 1-13 1-10 16-10 17-1 10 0 12 14 1 14z"/><path d="M6 29q12 7 23 0"/></g>';
 if(name==='Matplotlib')return '<g transform="translate('+x+' '+y+')" stroke="'+color+'" stroke-width="3" fill="none"><path d="M3 3v28h28M6 25l8-14 7 8 9-15"/></g>';
 return txt(x+17,y+24,mark,mark.length>2?15:20,t.text,'text-anchor="middle"');
}
function stack(t){
 let s=heading(t,'16 tools','Toolkit','Analytics first. Cloud and DevOps in progress.');
 for(const [i,[name,mark,color]] of C.stack.entries()){
  const x=32+(i%8)*153,y=103+Math.floor(i/8)*132;
  let tile=rect(x,y,142,118,t.panel,t.line,14)+rect(x+45,y+13,52,52,t.soft,'none',12)+toolMark(name,mark,x+54,y+22,t,color)+rect(x+48,y+65,46,4,color,'none',2)+txt(x+71,y+94,name,name.length>10?14:16,t.text,'text-anchor="middle"');
  s+=group(tile,i*.065,'flip');
 }
 return shell(1280,376,'Toolkit',t,s,C.stack.map(a=>a[0]).join(', '));
}
function stats(t){
 const m=[['Commits',D.commits],['PRs',D.prs],['Issues',D.issues],['Stars',D.stars],['Repos',D.repos]];
 let s=heading(t,'public','GitHub stats','12-month activity / public repositories',630),max=Math.max(1,...m.map(a=>Number.isFinite(a[1])?a[1]:0));
 for(const [i,[label,n]] of m.entries()){
  const x=52+i*115;
  s+=txt(x+22,126,fmt(n),29,t.text,'text-anchor="middle" font-weight="700"');
  const count=Number.isFinite(n)&&n>0?Math.max(1,Math.round(Math.log1p(n)/Math.log1p(max)*8)):0;
  for(let j=0;j<8;j++){let y=151+(7-j)*20;s+=sq(x,y,16,t.pixel[0])+sq(x+20,y,16,t.pixel[0]);if(j<count)s+=group(sq(x,y,16,t.pixel[Math.min(4,1+Math.floor(j/2))])+sq(x+20,y,16,t.pixel[Math.min(4,1+Math.floor(j/2))]),(i*8+j)*.035,'drop');}
  s+=txt(x+18,339,label,17,t.muted,'text-anchor="middle"');
 }
 s+=txt(32,378,[D.commits,D.prs,D.issues].every(Number.isFinite)?(D.statsSource==='search'?'Activity: public search results (past year)':'Activity: GitHub contribution totals'):'— = awaiting GitHub activity data',17,t.muted);
 return shell(630,403,'GitHub stats',t,s,m.map(a=>a[0]+': '+fmt(a[1])).join(', '));
}
function percentages(langs){
 const items=Object.entries(langs??{}).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
 if(items.length>5){items.splice(5,Infinity,['Other',items.slice(5).reduce((n,a)=>n+a[1],0)]);}
 const total=items.reduce((n,a)=>n+a[1],0);if(!total)return [];
 let result=items.map(([name,n])=>({name,raw:n/total*100,count:Math.floor(n/total*100)}));
 let left=100-result.reduce((n,p)=>n+p.count,0);for(const p of [...result].sort((a,b)=>(b.raw-b.count)-(a.raw-a.count)).slice(0,left))p.count++;
 return result.filter(p=>p.count>0);
}
function languages(t){
 const ps=percentages(D.languages),colors=t===themes.dark?['#ff667c','#f5a85d','#56bcc5','#8da9ee','#c49be8','#a6a5aa']:['#bd2445','#b56c13','#168998','#536bbf','#9852b6','#77717a'];
 let s=heading(t,'100 blocks','Languages','Share of bytes in public, non-fork repos',630);
 const units=ps.flatMap((p,i)=>Array(p.count).fill(colors[i]));
 for(let i=0;i<100;i++){const x=34+(i%10)*25,y=108+Math.floor(i/10)*25;s+=sq(x,y,21,t.pixel[0]);if(units[i])s+=sq(x,y,21,units[i],'reveal',i*.018);}
 for(const [i,p] of ps.entries()){const y=127+i*39;s+=group(sq(306,y-16,17,colors[i])+txt(334,y,p.name,19,t.text)+txt(598,y,p.count+'%',20,t.text,'text-anchor="end"'),i*.16);}
 if(!ps.length)s+=txt(306,140,'Awaiting GitHub',20,t.muted)+txt(306,172,'language data',20,t.muted);
 s+=txt(34,378,ps.length?'Each block = 1% (rounded)':'No fabricated values',17,t.muted);
 return shell(630,403,'Languages',t,s,ps.map(p=>p.name+' '+p.count+'%').join(', ')||'Language data unavailable');
}
function streakData(days){
 const d=[...days].sort((a,b)=>a.date.localeCompare(b.date));let best=[],run=[];
 for(const day of d){if(day.count>0){if(run.length&&Date.parse(day.date)-Date.parse(run.at(-1).date)!==86400000)run=[];run.push(day);if(run.length>best.length)best=[...run];}else run=[];}
 let i=d.length-1;if(d[i]?.count===0)i--;let current=0;while(i>=0&&d[i].count>0){current++;i--;}
 return {best,current,total:d.reduce((s,a)=>s+a.count,0)};
}
function streak(t){
 const d=D.days??[],v=streakData(d);let s=heading(t,'rolling year','Contribution grid','The public GitHub calendar, one square per day.');
 const dates=d.length?d:[];
 const start=dates.length?new Date(dates[0].date+'T00:00:00Z'):null;
 if(start)start.setUTCDate(start.getUTCDate()-start.getUTCDay());
 const best=new Set(v.best.map(a=>a.date));
 for(let w=0;w<54;w++)for(let r=0;r<7;r++)s+=sq(35+w*17,111+r*19,14,t.pixel[0]);
 let i=0,last='';
 for(const day of dates){const date=new Date(day.date+'T00:00:00Z'),w=Math.floor((date-start)/604800000),r=date.getUTCDay();if(w<0||w>=54)continue;const x=35+w*17,y=111+r*19;
  const level=day.level??(day.count===0?0:day.count<=2?1:day.count<=5?2:day.count<=9?3:4);
  s+=sq(x,y,14,t.pixel[Math.min(4,level)],'reveal',w*.035+r*.013,2);
  if(best.has(day.date))s+='<rect x="'+(x-.6)+'" y="'+(y-.6)+'" width="15.2" height="15.2" rx="2" stroke="'+t.accent+'" stroke-width="1.7" fill="none" class="streak" style="--d:'+(i++*.04).toFixed(2)+'s"/>';
  const mon=date.toLocaleString('en-US',{month:'short',timeZone:'UTC'});if(mon!==last&&r===0){if(w<52)s+=txt(x,102,mon,13,t.muted);last=mon;}
 }
 s+=line(973,104,973,261,t.line,1)+txt(1000,130,'CONTRIBUTIONS',16,t.muted)+txt(1000,163,dates.length?fmt(D.total??v.total):'—',31,t.text,'font-weight="700"')+txt(1000,197,'CURRENT / LONGEST',16,t.muted)+txt(1000,233,dates.length?v.current+' / '+v.best.length+' days':'—',25,t.accent);
 s+=txt(35,282,dates.length?('Longest streak: '+dateLabel(v.best[0]?.date)+' — '+dateLabel(v.best.at(-1)?.date)):'Awaiting verified contribution data',18,t.muted);
 for(let j=0;j<5;j++)s+=sq(1117+j*23,269,17,t.pixel[j]);
 return shell(1280,313,'Contribution grid',t,s,dates.length?fmt(D.total??v.total)+' contributions; longest streak '+v.best.length+' days.':'Contribution data unavailable');
}
function projectHead(t){return shell(1280,96,'Featured projects',t,heading(t,'selected work','Featured projects','Click a card to explore the repository.'));}
function project(t,p,i){
 let s=rect(27,27,50,50,t.panel,t.line,11);
 for(let y=0;y<3;y++)for(let x=0;x<3;x++)s+=sq(35+x*12,35+y*12,9,(x+y+i)%3===0?t.accent:t.pixel[1]);
 s+=txt(94,48,p.name,p.name.length>25?23:26,t.text,'font-weight="700"')+txt(94,76,p.language,17,t.accent)+txt(599,50,'↗',26,t.accent,'text-anchor="end"');
 s+=group(p.description.map((v,j)=>txt(30,120+j*26,v,21,t.muted)).join(''),.12);
 let x=30;for(const tag of p.tags){const w=tag.length*11+26;s+=rect(x,172,w,34,t.panel,t.line,10)+txt(x+w/2,194,tag,16,t.text,'text-anchor="middle"');x+=w+12;}
 return shell(630,232,p.name,t,s,p.name+'. '+p.description.join(' ')+'. '+p.tags.join(', '));
}
function linkCard(t,l){
 const s=rect(17,17,58,58,t.panel,t.line,12)+(l.label==='GitHub'&&ICONS.GitHub?'<g transform="translate(30 30) scale(1.35)" fill="'+t.text+'">'+ICONS.GitHub.map(d=>'<path d="'+E(d)+'"/>').join('')+'</g>':txt(46,55,l.mark,24,t.accent,'text-anchor="middle" font-weight="700"'))+txt(92,54,l.label,l.label.length>11?19:23,t.text,'font-weight="700"')+txt(282,54,'↗',22,t.accent,'text-anchor="end"');
 return shell(310,92,l.label,t,group(s,.08),l.label);
}
function footer(t){
 let s=txt(33,42,'$ git push origin main',23,t.text,'font-weight="700"');
 for(let i=0;i<49;i++){s+=sq(34+i*24,66,19,t.pixel[0]);s+=sq(34+i*24,66,19,t.accent,'reveal',i*.038);}
 s+=txt(33,122,'✓ Everything up-to-date',21,t.accent)+txt(1246,122,'Keep learning. Keep building.',19,t.muted,'text-anchor="end"');
 return shell(1280,149,'Everything up-to-date',t,s);
}
const all=[];
for(const [mode,t] of Object.entries(themes)){
 const res={'header':header(t),'about':about(t),'stack':stack(t),'stats':stats(t),'languages':languages(t),'streak':streak(t),'projects':projectHead(t),'footer':footer(t)};
 C.projects.forEach((p,i)=>res['project-'+(i+1)]=project(t,p,i));C.links.forEach((p,i)=>res['link-'+(i+1)]=linkCard(t,p));
 for(const [name,svg] of Object.entries(res)){fs.writeFileSync(path.join(cards,name+'-'+mode+'.svg'),svg);all.push(name+'-'+mode+'.svg');}
}
const pic=(name,alt,width=100)=>'<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/'+name+'-dark.svg"><source media="(prefers-color-scheme: light)" srcset="profile/cards/'+name+'-light.svg"><img src="profile/cards/'+name+'-dark.svg" alt="'+E(alt)+'" width="'+width+'%"></picture>';
const href=(url,markup)=>'<a href="'+E(url)+'">'+markup+'</a>';
const row=(...items)=>'<p align="center">\n'+items.join('\n')+'\n</p>\n';
let md='<!-- Generated by profile/render.mjs. Edit profile/config.json. -->\n\n';
md+=row(pic('header',C.name+' — '+C.role))+row(pic('about',C.bio))+row(pic('stack','Toolkit: '+C.stack.map(a=>a[0]).join(', ')))+row(pic('stats','GitHub stats',49),pic('languages','Programming language usage',49))+row(pic('streak','Public contribution calendar'))+row(pic('projects','Featured projects'));
for(let i=0;i<C.projects.length;i+=2)md+=row(...C.projects.slice(i,i+2).map((p,j)=>href('https://github.com/'+C.username+'/'+p.repo,pic('project-'+(i+j+1),p.name+': '+p.description.join(' '),49))));
md+=row(...C.links.map((l,i)=>href(l.url,pic('link-'+(i+1),l.label,23))))+row(pic('footer','Everything up-to-date. Keep learning. Keep building.'));
md+='\n<details>\n<summary>Text version &amp; current learning projects</summary>\n\n'+C.bio+'\n\n**Career focus:** '+C.focus+'\n\n**Current learning project:** [Customer churn prediction with explainable ML](https://github.com/'+C.username+'/customer-churn-prediction-explainable-ml) — in progress.\n\n**Skills:** '+C.stack.map(p=>p[0]).join(', ')+'.\n\n**Featured projects:**\n'+C.projects.map(p=>'- ['+p.name+'](https://github.com/'+C.username+'/'+p.repo+') — '+p.description.join(' ')).join('\n')+'\n\n'+C.links.map(l=>'['+l.label+']('+l.url+')').join(' · ')+'\n\n</details>\n';
fs.writeFileSync(path.join(root,'README.md'),md);
const preview=mode=>'<section class="'+mode+'"><h2>'+mode+' mode</h2>'+md.replaceAll(/<picture><source.+?<img src="profile\/cards\/([^"]+)-dark\.svg" alt="([^"]*)" width="([^"]+)"[^>]*><\/picture>/g,(_m,n,a,w)=>'<img src="cards/'+n+'-'+mode+'.svg" alt="'+a+'" style="width:'+w+'">').split('<details>')[0]+'</section>';
fs.writeFileSync(path.join(dir,'preview.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><title>Profile cards preview</title><style>*{box-sizing:border-box}body{margin:0;font:16px system-ui;background:#555}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;max-width:1600px;margin:auto;padding:16px}section{padding:14px;min-width:0}.dark{background:#0d1117;color:#fff}.light{background:#fff;color:#24292f}p{margin:8px 0}img{vertical-align:middle;max-width:100%;}h2{font-size:18px;margin:5px 0 16px} @media(max-width:800px){main{grid-template-columns:1fr}}</style><main>'+preview('dark')+preview('light')+'</main></html>');
console.log('Rendered '+all.length+' SVGs, README.md and preview.html');
