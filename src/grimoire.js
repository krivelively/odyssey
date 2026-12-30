import {readFileSync} from 'node:fs';

// Read the same catalogue as the standalone player without running browser code.
const source = readFileSync('public/grimoire/library.js', 'utf8');
const spells = JSON.parse(source.replace(/^window\.SPELLS\s*=\s*/, '').replace(/;\s*$/, ''));
export const demos = new Map(spells.map(s => [s.name, './grimoire/index.html#'+s.id]));

export const tomes = new Map(spells.map(s => [s.name, s.icon]));
const field = spells.filter(s => /^(低阶|中阶).系$/.test(s.trait));
const added = s => s.keywords?.includes('新增 V67');
export const latestSpells = field.filter(added).map(spellRow);
export const fieldSpells = field.filter(s => !added(s)).map(spellRow);
function spellRow(s) {
  return [
    s.name, s.trait, s.name+'魔导书', s.cost, s.usage.match(/冷却 ([\d.]+ 秒)/)[1], s.summary
  ];
}

// Use each recording and its instructions in both the chapter and the atlas.
const combinations = [
  ["bowpool-67", "三泡齐射"],
  ["firedisc-67", "折镰绕侧"],
  ["cliff-67", "牵引登高"],
  ["returnstorm-67", "回牵落雷"],
  ["bellstorm-67", "三响冰波"],
  ["orbmirror-67", "折线突进"],
  ["orbpool-67", "穿泡导雷"],
  ["chainpool-67", "引雷跳弧"],
  ["beammirror-67", "折光连射"]
];
export const resonance = combinations.map(([key, title]) => {
  const owner = spells.find(s => s.videos.some(v => v.key === key));
  const clip = owner.videos.find(v => v.key === key);
  return [clip.angle, title, clip.tip, key, owner.id];
});

export const arcanaSpells = spells.filter(s => s.trait === '咒术整合版').map(s => [
  s.name, 'V71 · 咒术', '整合版 · 2 级指令权限', s.cost, s.usage.match(/冷却 ([\d.]+ 秒)/)[1], s.summary
]);

export const previewSpells = spells.filter(s => s.group === '元素试演').map(s => [
  s.name, s.group, '需指令权限', s.cost, '—', s.summary
]);
