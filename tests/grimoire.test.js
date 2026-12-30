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
  assert.equal(rows.length,59);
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

const sections = contents.find(c=>c.slug==='magic').sections;
const rowsFor = id => sections.find(s=>s.id===id).rows;

test('The V67 catalogue leads with the twelve additions and keeps only the latest cuts', () => {
  const ids = ['driftbubble','arcshift','rimemirror','firefinch','peal','launchwave',
    'frosteave','cinderscythe','volthook','backflow','frostbell','windbow'];
  assert.deepEqual(spells.slice(0,12).map(s=>s.id),ids);
  assert.deepEqual(rowsFor('spells').slice(0,12).map(r=>r[0]),spells.slice(0,12).map(s=>s.name));
  for(const id of [...ids,'flight','gale','breeze']){
    const s = spells.find(entry=>entry.id===id);
    assert.equal(s.videos[0].key,id+'-67');
  }
  for(const id of ['morgan','excalibur']){
    const s = spells.find(entry=>entry.id===id);
    assert.deepEqual(s.videos.map(v=>v.key),[id+'-world']);
    assert.match(s.usage,/滚轮.*V/);
  }
});

test('Each resonance lesson shares a playable clip with its spell', () => {
  const rows = rowsFor('resonance');
  assert.equal(rows.length,9);
  assert.equal(new Set(rows.map(r=>r[3])).size,9);
  for(const [pair,,tip,key,id] of rows){
    const v = spells.find(s=>s.id===id).videos.find(v=>v.key===key);
    assert.equal(v.angle,pair);
    assert.equal(v.tip,tip);
    for(const name of pair.split(' × '))assert.ok(demos.has(name),name);
  }
});

test('Wheel and training guides have matching recordings and posters', () => {
  assert.equal(rowsFor('controls').length,5);
  assert.equal(rowsFor('growth').length,4);
  const items = [...rowsFor('controls'),...rowsFor('growth')];
  const files = items.flatMap(row=>[row[3]+'.jpg',row[3]+'.mp4']);
  assert.deepEqual(files.sort(), readdirSync(root+'guide').sort());
  for(const file of files)assert.ok(statSync(root+'guide/'+file).size>0);
  assert.match(rowsFor('controls').flat().join(' '),/滚轮.*左键/);
  assert.doesNotMatch(src+items.flat().join(' '),/按 Tab|按住武器固有技能键|按 K 装备/);
});

test('V71 integration footage is labelled and keeps the full in-game cuts', () => {
  const branch = spells.filter(s => s.trait==='咒术整合版');
  assert.deepEqual(branch.map(s=>s.id), ['worldcut','hollow','furnace']);
  assert.deepEqual(branch.map(s=>s.videos[0].seconds),[6.05,15.15,25.75]);
  for(const s of branch){
    assert.match(s.note,/V71.*2 级指令权限/);
    assert.deepEqual(s.videos.map(v=>v.key),[s.id+'-arc71']);
    const row = rowsFor('spells').find(r=>r[0]===s.name);
    assert.deepEqual(row.slice(1,4),['V71 · 咒术','整合版 · 2 级指令权限',s.cost]);
  }
});
