import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {contents} from '../src/pages-data.js';
import {demos} from '../src/grimoire.js';

const root = 'public/grimoire/';
const src = readFileSync(root+'library.js','utf8');
const spells = JSON.parse(src.slice(src.indexOf('['),src.lastIndexOf(']')+1));

test('Every magic row links to exactly one entry and all media are in use', () => {
  const rows = contents.find(c=>c.slug==='magic').sections.find(s=>s.id==='spells').rows;
  assert.equal(rows.length,43);
  assert.equal(new Set(rows.map(r=>r[0])).size,spells.length);
  assert.equal(new Set(spells.map(s=>s.id)).size,spells.length);
  for (const row of rows) assert.ok(demos.has(row[0]),row[0]);
  const media = [];
  for (const spell of spells) {
    assert.equal(demos.get(spell.name),'./grimoire/index.html#'+spell.id);
    assert.ok(statSync(root+'assets/tomes/'+spell.icon+'.png').size);
    assert.ok(spell.videos.length);
    for (const v of spell.videos) {
      assert.ok(v.seconds>0 && v.audio && v.fps===60);
      media.push(v.key+'.mp4',v.key+'.jpg');
    }
  }
  assert.deepEqual(readdirSync(root+'media').sort(),media.sort());
});

test('Salvo includes basic attacks, both Starfall charges and all three volleys', () => {
  const clips = spells.find(s=>s.id==='salvo').videos;
  assert.deepEqual(clips.map(v=>v.angle),['五连普攻','星落短蓄','星落满蓄','三束连射','六束连射','九束连射']);
  assert.ok(clips.every(v=>v.tip.includes('MP')));
});

test('School shortcuts lead to basic attacks, short and full holds', () => {
  const html=readFileSync(root+'index.html','utf8');
  for(const id of ['salvo','rime','vollzanbel','thunder','undertide']){
    assert.ok(html.includes('#'+id+'/basic'));
    const {videos}=spells.find(s=>s.id===id);
    for(const kind of ['basic','short','full'])assert.ok(videos.some(v=>v.key.includes(kind)),id+' '+kind);
  }
});
