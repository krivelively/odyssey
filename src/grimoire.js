import {readFileSync} from 'node:fs';

// Read the same catalogue as the standalone player without running browser code.
const source = readFileSync('public/grimoire/library.js', 'utf8');
const spells = JSON.parse(source.replace(/^window\.SPELLS\s*=\s*/, '').replace(/;\s*$/, ''));
export const demos = new Map(spells.map(s => [s.name, './grimoire/index.html#'+s.id]));

export const tomes = new Map(spells.map(s => [s.name, s.icon]));
export const fieldSpells = spells.filter(s => /^(低阶|中阶).系$/.test(s.trait)).map(s => [
  s.name, s.trait, s.name+'魔导书', s.cost, s.usage.match(/冷却 ([\d.]+ 秒)/)[1], s.summary
]);
export const previewSpells = spells.filter(s => s.group === '元素试演').map(s => [
  s.name, s.group, '需指令权限', s.cost, '—', s.summary
]);
