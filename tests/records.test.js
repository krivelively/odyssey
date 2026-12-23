import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const script = readFileSync(new URL('../public/js/records.js',import.meta.url),'utf8');
function model(data={}) {
  const localStorage={getItem:key=>data[key] ? JSON.stringify(data[key]) : null};
  return runInNewContext(script+'\nOdysseyRecords',{structuredClone,localStorage});
}
function node(id,...prereqs){
  return {id,prereqs,code:id,title:id,type:'main',status:'草稿',x:50,y:50};
}
const backup=(...nodes)=>({questChapters:[{id:'ch-01',name:'A',nodes}]});

test('Read old tasks and discard unrelated legacy fields',()=>{
  const app=model({odyssey_codex_state_v1:{...backup(node('a')),mods:[]}});
  assert.equal(app.read('quests')[0].nodes[0].code,'a');
  assert.equal(app.read('shops').length,3);
  assert.equal(app.searchEntries().find(e=>e[0]==='a')[2],'./quest-manager.html#ch-01/a');
});

test('Branches converge only after the longest prerequisite path',()=>{
  const app=model();
  const grid=app.layers([node('d','a','c'),node('c','b'),node('a'),node('b','a')]);
  assert.equal(grid.length,4);
  assert.equal(grid.at(-1)[0].id,'d');
});

test('Reject cycles, missing links, duplicate IDs and malformed positions',()=>{
  const app=model();
  assert.throws(()=>app.parse('quests',backup(node('a','b'),node('b','c'),node('c','a'))),/循环/);
  assert.throws(()=>app.parse('quests',backup(node('a','b'))),/不存在/);
  assert.throws(()=>app.parse('quests',backup(node('a'),node('a'))),/重复/);
  assert.throws(()=>app.parse('quests',backup({...node('a'),x:Infinity})),/坐标/);
});

test('Keep zero stock distinct from unlimited and reject malformed imports',()=>{
  const app=model();
  const record={id:'x',title:'A',price:8.25,quantity:1,currency:'币',enabled:true};
  const shops=app.read('shops');
  shops[0].items.push({...record,stock:0},{...record,id:'y',stock:null});
  const items=app.parse('shops',{shops})[0].items;
  assert.equal(items[0].stock,0);
  assert.equal(items[1].stock,null);
  assert.equal(shops[1].items.length,0);
  shops[0].items[0].price=-1;
  assert.throws(()=>app.parse('shops',{shops}),/价格/);
  assert.throws(()=>app.parse('shops',backup()),/商店目录/);
});
