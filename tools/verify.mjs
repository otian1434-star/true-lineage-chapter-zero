import {JSDOM,VirtualConsole} from 'jsdom';
import {readFile,access,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const html=await readFile(path.join(root,'index.html'),'utf8');
const errors=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
const dom=new JSDOM(html,{url:'http://localhost/true-lineage-chapter-zero/',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document;
w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
for(const f of ['config.js','data/encyclopedia.js','data/beginner-guides.js','app.js'])w.eval(await readFile(path.join(root,f),'utf8'));
const sleep=()=>new Promise(r=>setTimeout(r,10));
async function route(hash){w.location.hash=hash;await sleep();}
assert.equal(d.querySelector('[data-link="line"]').href,'https://lin.ee/zBpGNf1');
assert.ok(d.querySelector('.gamex-link').href.includes('gamex123.com/lineage.html'));
assert.ok(d.querySelector('.designer-credit').textContent.includes('@323rffot'));
d.querySelector('[data-sponsor]').click();assert.ok(d.querySelector('dialog').open);assert.match(d.querySelector('#detail-content').textContent,/準備中/);d.querySelector('dialog').close();
let verified=0;
for(const type of ['monster','item','spell','craft']){
 await route('encyclopedia/'+type);
 let count=0;
 while(true){
  const buttons=[...d.querySelectorAll('.name-button')];
  for(const b of buttons){b.click();const text=d.querySelector('#detail-content').textContent;assert.ok(d.querySelector('dialog').open);assert.doesNotMatch(text,/\[object Object\]|undefined|NaN/);assert.ok(d.querySelector('.detail-title').textContent.length);d.querySelector('dialog').close();count++;}
  if(d.querySelector('#next').disabled)break;
  d.querySelector('#next').click();
 }
 assert.equal(count,w.ENCYCLOPEDIA[type].length);verified+=count;
}
await route('encyclopedia/craft?q='+encodeURIComponent('高級皮革'));
d.querySelector('.name-button').click();assert.match(d.querySelector('#detail-content').textContent,/皮革 × 20/);assert.match(d.querySelector('#detail-content').textContent,/成功率 100%/);d.querySelector('dialog').close();
await route('encyclopedia/monster?q='+encodeURIComponent('妖魔'));
d.querySelector('.name-button').click();const related=d.querySelector('[data-related^="item:"]');assert.ok(related);related.click();assert.match(d.querySelector('#detail-content').textContent,/掉落來源/);d.querySelector('dialog').close();
const thiefSkills=['瞬影步','障眼術','暮色煙幕','竊取','攫襲','擲刃','突破','激升','夜幕面紗','幻影步'];
await route('encyclopedia/spell');
d.querySelector('#db-filter').value='盜賊';d.querySelector('#db-filter').dispatchEvent(new w.Event('change'));
assert.equal(d.querySelector('#db-filter').value,'盜賊');
let thiefNames=[];
for(;;){thiefNames.push(...[...d.querySelectorAll('.name-button')].map(b=>b.textContent.trim()));if(d.querySelector('#next').disabled)break;d.querySelector('#next').click();}
for(const name of thiefSkills){assert.ok(thiefNames.includes(name),name+' missing from thief filter');await route('encyclopedia/spell?q='+encodeURIComponent(name));d.querySelector('.name-button').click();assert.match(d.querySelector('#detail-content').textContent,/盜賊/);assert.match(d.querySelector('#detail-content').textContent,/施放消耗/);d.querySelector('dialog').close();}
await route('thief');assert.equal(d.querySelector('h1').textContent,'全新第五職業－盜賊');assert.equal(d.querySelectorAll('.thief-skill').length,10);assert.ok(d.querySelector('a[href="#beginner/thief"]'));
await route('beginner');assert.equal(d.querySelectorAll('.tutorial-class-card').length,5);assert.equal(d.querySelectorAll('.tutorial-basics .tutorial-card').length,6);
for(const c of w.BEGINNER_GUIDES.classes){await route('beginner/'+c.id);assert.ok(d.querySelector('h1').textContent.includes(c.name));assert.equal(d.querySelector('.tutorial-nav [aria-current="page"]').hash,'#beginner/'+c.id);assert.equal(d.querySelectorAll('.tutorial-steps li').length,4);assert.doesNotMatch(d.querySelector('#main').textContent,/undefined|\[object Object\]/);assert.ok(d.querySelector('a[href^="#encyclopedia/spell?q="]'));d.querySelector('[data-jump="tutorial-skills"]').click();}
await route('guide/thief');assert.equal(d.querySelector('#class-panel h2').textContent,'盜賊');
await route('home');assert.match(d.querySelector('h1').textContent,/全新第五職業/);assert.match(d.querySelector('h1').textContent,/盜賊/);assert.ok(d.querySelector('.thief-feature a[href="#beginner/thief"]'));assert.ok(d.querySelector('#nav a[href="#thief"]'));assert.ok(d.querySelector('#nav a[href="#beginner"]'));
await route('encyclopedia/all?q='+encodeURIComponent('<img src=x onerror=alert(1)>'));assert.ok(!d.querySelector('#main img[src="x"]'));assert.match(d.querySelector('#db-results').textContent,/找不到/);
for(const r of ['news','news/welcome','news/database','news/community','guide','download','sources','home']){await route(r);assert.ok(d.querySelector('h1'));assert.doesNotMatch(d.querySelector('#main').textContent,/undefined|\[object Object\]/);}
await route('guide');assert.equal(d.querySelectorAll('[data-class]').length,5);for(const b of [...d.querySelectorAll('[data-class]')]){b.click();assert.ok(d.querySelector('#class-panel h2'));}
assert.equal(d.querySelector('#class-panel h2').textContent,'盜賊');assert.equal(d.querySelectorAll('.class-skills>div').length,4);assert.match(d.querySelector('#class-panel').textContent,/暮色煙幕/);
assert.doesNotMatch(d.querySelector('#main').textContent,/依經典版官方盜賊介紹整理|新技能尚未列入|查閱官方盜賊介紹|查詢相關魔法|以上為經典職業概念介紹/);
const paths=new Set();function walk(x){if(!x||typeof x!=='object')return;for(const[k,v]of Object.entries(x)){if(k==='image'&&typeof v==='string'&&v.startsWith('assets/'))paths.add(v);else if(typeof v==='object')walk(v);}}walk(w.ENCYCLOPEDIA);
for(const p of paths)await access(path.join(root,p));
assert.equal(errors.length,0,errors.join('\n'));
const report={verifiedAt:new Date().toISOString(),entriesOpened:verified,localImagesChecked:paths.size,checks:['all encyclopedia detail dialogs','pagination','recipe quantities and success rate','monster-item cross reference','10 thief skills in class filter and search','thief feature and skill page','5 class beginner guides and navigation','project subpath links','search escaping','navigation','sponsor pending state','footer links'],errors};
await writeFile(path.join(root,'data/verification.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));w.close();
