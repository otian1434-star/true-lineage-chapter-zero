import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const directory=fileURLToPath(new URL('../data/', import.meta.url));
const api='https://api-goats.plaync.com/linclassic/v2.0';
const publicSite='https://lineageclassic.plaync.com/zh-tw/info/';
await mkdir(directory,{recursive:true});
async function get(path,params={}){
  const url=api+path+'?'+new URLSearchParams({locale:'zh-tw',...params});
  for(let n=0;n<3;n++){
    try {const r=await fetch(url);if(!r.ok)throw Error(`${r.status} ${url}`);return await r.json();}
    catch(e){if(n===2)throw e;await new Promise(r=>setTimeout(r,1000*(n+1)));}
  }
}
async function search(kind,params={}){
  let rows=[];
  for(let page=1;;page++){
    const r=await get(`/dict/search/${kind}`,{page,size:50,...params});
    rows.push(...r.contents);
    if(page>=r.pagination.lastPage)break;
  }
  return rows;
}
const categories={item:await get('/game/item/category'),monster:await get('/game/monster/form'),regions:await get('/game/monster/region'),classes:await get('/game/character/class')};
const data={generatedAt:new Date().toISOString(),referenceOnly:true,sources:[{name:'NCSOFT 天堂：經典版遊戲百科',url:publicSite+'monster',api,scope:'重新擷取的公開繁體中文百科資料僅供核對；須確認真天堂同步採用後，才可作為本服設定公開。'},{name:'6Sword 經典版補充查閱',url:'https://6sword.com/zh-TW/lc',scope:'僅提供外部查閱，未複製其資料庫。'},{name:'HIVEARY 掉寶補充查閱',url:'https://www.hiveary.org/system-dev/lineage-drop-query',scope:'僅提供外部查閱，未複製其資料庫。'}],categories,counts:{},errors:[]};
for(const kind of ['monster','item','spell','craft']){
  const groups=kind==='item'?await Promise.all(categories.item.map(c=>search(kind,{category1:c.id}))):[await search(kind)];
  const rows=[...new Map(groups.flat().map(r=>[r.id,r])).values()];
  data[kind]=rows.map(r=>({...r,name:r.name||r.outputs?.map(i=>i.name).join('、')||`製作 ${r.id}`,sourceUrl:publicSite+kind+'?detail='+kind+'_'+r.id}));
  data.counts[kind]=rows.length;
  console.log(kind,rows.length);
}
// Craft lists already include complete recipes; there is no /game/craft/:id endpoint.
const jobs=Object.keys(data.counts).filter(kind=>kind!=='craft').flatMap(kind=>data[kind].map(row=>({kind,row})));
let done=0;
async function worker(){
  for(;;){const job=jobs.shift();if(!job)return;const {kind,row}=job;
    try{row.detail=await get(`/game/${kind}/${row.id}`,{enchantLevel:0});}
    catch(e){data.errors.push({kind,id:row.id,error:e.message});}
    if(++done%100===0)console.log('details',done);
  }
}
await Promise.all(Array.from({length:4},worker));
// The official item search omits materials and many drop records. Resolve every
// concrete item ID referenced by the complete monster/spell/craft dataset.
const references=new Map();
for(const m of data.monster)for(const group of m.detail?.rewards||[])for(const item of group.rewards||[])references.set(item.id,item.name);
for(const s of data.spell)if(s.detail?.textbook)references.set(s.detail.textbook.id,s.detail.textbook.name);
for(const c of data.craft){for(const item of c.outputs||[])references.set(item.id,item.name);for(const slot of c.inputs||[])for(const item of slot.items||[])references.set(item.id,item.name);}
const known=new Set(data.item.map(r=>r.id));
const additional=[...references].filter(([id])=>!known.has(id));
async function resolveItems(){for(;;){const next=additional.shift();if(!next)return;const[id,name]=next;try{const detail=await get(`/game/item/${id}`,{enchantLevel:0});data.item.push({id,name:detail.name||name,image:detail.image,categoryName:detail.categoryName,options:detail.options||[],sourceUrl:publicSite+'item?detail=item_'+id,detail});}catch(e){data.errors.push({kind:'item',id,error:e.message});}}}
console.log('additional referenced items',additional.length);
await Promise.all(Array.from({length:4},resolveItems));
data.counts.item=data.item.length;
await writeFile(directory+'encyclopedia.json',JSON.stringify(data));
await writeFile(directory+'encyclopedia.js','window.ENCYCLOPEDIA = '+JSON.stringify(data)+';\n');
await writeFile(directory+'sources.json',JSON.stringify({generatedAt:data.generatedAt,sources:data.sources,counts:data.counts,errors:data.errors},null,2));
console.log(JSON.stringify({counts:data.counts,errors:data.errors}));
