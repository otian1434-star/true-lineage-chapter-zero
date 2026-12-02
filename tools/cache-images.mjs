import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const dataURL=new URL('../data/encyclopedia.json',import.meta.url);
const d=JSON.parse(await readFile(dataURL,'utf8'));
const directory=new URL('../assets/encyclopedia/',import.meta.url);
await mkdir(directory,{recursive:true});
await writeFile(new URL('unavailable.svg',directory),'<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="8" fill="#1b1d1c"/><path d="m40 18 20 22-20 22-20-22Z" fill="none" stroke="#9d8962" stroke-width="2"/><path d="M40 30v14m0 7v2" stroke="#9d8962" stroke-width="2"/></svg>');
const images=new Map();
function collect(value){
  if(!value||typeof value!=='object')return;
  const source=value.sourceImageUrl||value.image;
  if(typeof source==='string'&&source.startsWith('https://assets.playnccdn.com/')){
    const url=source;
    if(!images.has(url))images.set(url,[]);
    images.get(url).push(value);
  }
  for(const [key,child]of Object.entries(value))if(key!=='image'&&key!=='sourceImageUrl')collect(child);
}
collect(d);
const jobs=[...images];let downloaded=0,existing=0;const failures=[];
async function worker(){for(;;){const job=jobs.shift();if(!job)return;const[url,objects]=job;
  const match=new URL(url).pathname.match(/resources\/(.*)$/);
  const basename=(match?match[1].replaceAll('/','-'):createHash('sha256').update(url).digest('hex')+'.png');
  const path=new URL(basename,directory);
  try{
    let cached=false;try{cached=(await stat(path)).size>0;}catch{}
    if(cached)existing++;else{
      let buffer;
      for(let n=0;n<3;n++){try{const r=await fetch(url);if(!r.ok)throw Error(r.status);buffer=Buffer.from(await r.arrayBuffer());break;}catch(e){if(n===2)throw e;await new Promise(resolve=>setTimeout(resolve,500*(n+1)));}}
      await writeFile(path,buffer);downloaded++;
    }
    for(const object of objects){object.sourceImageUrl=url;object.image='assets/encyclopedia/'+basename;delete object.imageUnavailable;}
  }catch(e){failures.push({url,error:e.message});for(const object of objects){object.sourceImageUrl=url;object.image='assets/encyclopedia/unavailable.svg';object.imageUnavailable=true;}}
  if((downloaded+existing+failures.length)%100===0)console.log('cached',downloaded+existing,'failed',failures.length);
}}
console.log('unique images',images.size);
await Promise.all(Array.from({length:8},worker));
d.imageCache={generatedAt:new Date().toISOString(),downloaded,existing,total:images.size,failures};
await writeFile(dataURL,JSON.stringify(d));
await writeFile(new URL('../data/encyclopedia.js',import.meta.url),'window.ENCYCLOPEDIA = '+JSON.stringify(d)+';\n');
console.log(JSON.stringify(d.imageCache));
