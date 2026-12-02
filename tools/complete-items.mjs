import {readFile,writeFile} from 'node:fs/promises';
const file=new URL('../data/encyclopedia.json',import.meta.url);
const d=JSON.parse(await readFile(file,'utf8'));
d.errors=d.errors.filter(e=>e.kind!=='craft');
const refs=new Map();
for(const m of d.monster)for(const g of m.detail?.rewards||[])for(const r of g.rewards||[])refs.set(r.id,r.name);
for(const s of d.spell)if(s.detail?.textbook)refs.set(s.detail.textbook.id,s.detail.textbook.name);
for(const c of d.craft){for(const r of c.outputs||[])refs.set(r.id,r.name);for(const slot of c.inputs||[])for(const r of slot.items||[])refs.set(r.id,r.name);}
const known=new Set(d.item.map(r=>r.id));
const jobs=[...refs].filter(([id])=>!known.has(id));
console.log('additional items',jobs.length);
async function worker(){for(;;){const row=jobs.shift();if(!row)return;const[id,name]=row;try{const r=await fetch(`https://api-goats.plaync.com/linclassic/v2.0/game/item/${id}?locale=zh-tw&enchantLevel=0`);if(!r.ok)throw Error(r.status);const detail=await r.json();d.item.push({id,name:detail.name||name,image:detail.image,categoryName:detail.categoryName,options:detail.options||[],sourceUrl:`https://lineageclassic.plaync.com/zh-tw/info/item?detail=item_${id}`,detail});}catch(e){d.errors.push({kind:'item',id,error:e.message});}}}
await Promise.all(Array.from({length:4},worker));
d.counts.item=d.item.length;
await writeFile(file,JSON.stringify(d));
await writeFile(new URL('../data/encyclopedia.js',import.meta.url),'window.ENCYCLOPEDIA = '+JSON.stringify(d)+';\n');
await writeFile(new URL('../data/sources.json',import.meta.url),JSON.stringify({generatedAt:d.generatedAt,spellsUpdatedAt:d.spellsUpdatedAt,sources:d.sources,counts:d.counts,errors:d.errors},null,2));
console.log(JSON.stringify({counts:d.counts,errors:d.errors}));
