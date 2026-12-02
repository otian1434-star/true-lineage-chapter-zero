import {readFile, writeFile} from 'node:fs/promises';
const file = new URL('../data/encyclopedia.json', import.meta.url);
const data = JSON.parse(await readFile(file, 'utf8'));
const api = 'https://api-goats.plaync.com/linclassic/v2.0';
async function get(path, params = {}) {
  const response = await fetch(api + path + '?' + new URLSearchParams({locale: 'zh-tw', ...params}));
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}
const rows = [];
for (let page = 1; ; page++) {
  const result = await get('/dict/search/spell', {page, size: 50});
  rows.push(...result.contents);
  if (page >= result.pagination.lastPage) break;
}
const spells = [];
const jobs = [...rows];
await Promise.all(Array.from({length: 4}, async () => {
  for (;;) {
    const row = jobs.shift();
    if (!row) return;
    const detail = await get('/game/spell/' + row.id);
    spells.push({...row, classNames: detail.classNames ?? row.classNames,
      sourceUrl: 'https://lineageclassic.plaync.com/zh-tw/info/spell?detail=spell_' + row.id, detail});
  }
}));
data.spell = spells.sort((a,b) => a.id - b.id);
data.categories.classes = await get('/game/character/class');
data.counts.spell = spells.length;
data.spellsUpdatedAt = new Date().toISOString();
data.errors = data.errors.filter(e => e.kind !== 'spell');
await writeFile(file, JSON.stringify(data));
await writeFile(new URL('../data/encyclopedia.js', import.meta.url), 'window.ENCYCLOPEDIA = ' + JSON.stringify(data) + ';\n');
await writeFile(new URL('../data/sources.json', import.meta.url), JSON.stringify({generatedAt:data.generatedAt,spellsUpdatedAt:data.spellsUpdatedAt,sources:data.sources,counts:data.counts,errors:data.errors},null,2));
console.log(JSON.stringify({spells:spells.length,updatedAt:data.spellsUpdatedAt}));
