import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const {username}=JSON.parse(fs.readFileSync(path.join(dir,'config.json'),'utf8'));
const token=process.env.GITHUB_TOKEN;
if(!token){console.log('No GITHUB_TOKEN: keeping the current cards.');process.exit(0);}
const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'profile-cards'};
async function request(url,options={}){
 const r=await fetch(url,{...options,headers:{...headers,...options.headers}});
 if(!r.ok)throw new Error('GitHub request returned '+r.status);
 return r.json();
}
async function query(query,variables){
 const v=await request('https://api.github.com/graphql',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,variables})});
 if(v.errors?.length)throw new Error(v.errors.map(e=>e.message).join('; '));
 return v.data;
}
const now=new Date(), from=new Date(now.valueOf()-364*86400000);
async function graphqlData(){
const activity=await query(`query($login:String!,$from:DateTime!,$to:DateTime!){
 user(login:$login){
  contributionsCollection(from:$from,to:$to){
   totalCommitContributions totalPullRequestContributions totalIssueContributions
   contributionCalendar {totalContributions weeks {contributionDays{date contributionCount contributionLevel}}}
  }
 }
}`,{login:username,from:from.toISOString(),to:now.toISOString()});
if(!activity.user)throw new Error('GitHub user not found');
const c=activity.user.contributionsCollection, levels={NONE:0,FIRST_QUARTILE:1,SECOND_QUARTILE:2,THIRD_QUARTILE:3,FOURTH_QUARTILE:4};
const days=c.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(d=>({date:d.date,count:d.contributionCount,level:levels[d.contributionLevel]??0})));
let cursor=null,all=[];
do{
 const result=await query(`query($login:String!,$after:String){
 user(login:$login){repositories(first:100,after:$after,privacy:PUBLIC,ownerAffiliations:[OWNER]){
 pageInfo{hasNextPage endCursor}
 nodes{name isFork stargazerCount languages(first:100,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
 }}
}`,{login:username,after:cursor});
 const page=result.user.repositories;all.push(...page.nodes);cursor=page.pageInfo.hasNextPage?page.pageInfo.endCursor:null;
}while(cursor);
const langs={};
for(const r of all)if(!r.isFork&&r.name!==username)for(const edge of r.languages.edges)langs[edge.node.name]=(langs[edge.node.name]??0)+edge.size;
return {statsSource:'graphql',commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,stars:all.reduce((n,r)=>n+r.stargazerCount,0),repos:all.length,languages:Object.fromEntries(Object.entries(langs).sort(([a],[b])=>a.localeCompare(b))),days,total:c.contributionCalendar.totalContributions};
}
async function publicJson(url){
 const res=await fetch(url,{headers:{Accept:'application/vnd.github+json','User-Agent':'profile-cards'}});
 if(!res.ok)throw new Error('Public API returned '+res.status);
 return res.json();
}
async function publicData(){
 const base='https://api.github.com', since=from.toISOString().slice(0,10);
 let all=[];
 for(let i=1;;i++){
  const page=await publicJson(base+'/users/'+encodeURIComponent(username)+'/repos?per_page=100&type=owner&page='+i);
  all.push(...page);
  if(page.length<100)break;
 }
 const langs={};
 for(const r of all)if(!r.fork&&r.name!==username){
  const data=await publicJson(r.languages_url);
  for(const [k,v] of Object.entries(data))langs[k]=(langs[k]??0)+v;
 }
 const search=(kind,q)=>publicJson(base+'/search/'+kind+'?per_page=1&q='+encodeURIComponent(q));
 const [commits,prs,issues]=await Promise.all([
  search('commits','author:'+username+' author-date:>='+since),
  search('issues','author:'+username+' is:pr created:>='+since),
  search('issues','author:'+username+' is:issue created:>='+since)
 ]);
 if([commits,prs,issues].some(x=>x.incomplete_results))throw new Error('GitHub public search returned incomplete results');
 const res=await fetch('https://github.com/users/'+encodeURIComponent(username)+'/contributions',{headers:{'User-Agent':'profile-cards'}});
 if(!res.ok)throw new Error('Public contribution calendar returned '+res.status);
 const html=await res.text(), countById=new Map();
 for(const m of html.matchAll(/<tool-tip[^>]*for="(contribution-day-component-[^"]+)"[^>]*>([^<]+)</g)){
  const count=m[2].match(/([0-9,]+) contributions?/);
  if(count)countById.set(m[1],Number(count[1].replaceAll(',','')));
  else if(m[2].includes('No contribution'))countById.set(m[1],0);
 }
 const days=[];
 for(const m of html.matchAll(/data-date="([^"]+)" id="(contribution-day-component-[^"]+)" data-level="([0-4])"/g)){
  if(countById.has(m[2])&&m[1]>=since)days.push({date:m[1],count:countById.get(m[2]),level:Number(m[3])});
 }
 days.sort((a,b)=>a.date.localeCompare(b.date));
 if(days.length<350)throw new Error('Unable to verify the calendar; retaining previous data');
 return {statsSource:'search',commits:commits.total_count,prs:prs.total_count,issues:issues.total_count,repos:all.length,stars:all.reduce((a,r)=>a+r.stargazers_count,0),languages:langs,days,total:days.reduce((a,d)=>a+d.count,0)};
}
let data;
try{data=await graphqlData();}catch(e){console.warn('GraphQL failed; trying public REST and calendar:',e.message);data=await publicData();}
if(!data.days.length||!Number.isFinite(data.commits)||!Number.isFinite(data.total))throw new Error('Incomplete GitHub activity; existing cards will not be replaced');
fs.mkdirSync(path.join(dir,'data'),{recursive:true});
fs.writeFileSync(path.join(dir,'data/github.json'),JSON.stringify(data,null,2)+'\n');
fs.writeFileSync(path.join(dir,'snapshot.json'),JSON.stringify(data,null,2)+'\n');
console.log('Fetched '+data.repos+' public repositories and '+data.days.length+' calendar days.');
