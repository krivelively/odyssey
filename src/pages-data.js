// The order here also controls chapter navigation and search.
// Each row in a table follows the column order. Keep empty until the text is approved.
const table = (id,title,icon,columns,empty,rows=[]) => ({id,title,icon,columns,empty,rows});

const chapters = [
  {
    slug:'codex-cluster', title:'世界设定', label:'World', icon:'globe',
    sections:[
      table('world','世界法则','globe',['法则名称','生效条件','影响范围','规则说明'],'暂无世界法则'),
      table('history','历史纪年','scroll',['纪元','时间','事件','相关地点'],'暂无纪年记录'),
      table('groups','阵营','flag',['阵营名称','活动区域','阵营关系','相关任务'],'暂无阵营记录')
    ]
  },
  {
    slug:'magic', title:'葬送的魔法', label:'Grimoire', icon:'staff',
    sections:[
      table('spells','魔法一览','staff',['魔法名称','系别','习得条件','魔力消耗','冷却时间','效果说明'],'尚未收录魔法'),
      table('mechanics','机制详解','crystal',['机制名称','触发条件','生效规则','关联魔法','限制与应对'],'尚未收录机制'),
      table('growth','养成路径','steps',['养成阶段','前置条件','修习目标','所需材料','获取途径','解锁魔法'],'尚未收录养成路径')
    ]
  },
  {
    slug:'landscapes', title:'风景图鉴', label:'Atlas', icon:'peak',
    sections:[
      table('biomes','群系','peak',['群系名称','所在维度','地形特征','特有资源'],'尚未收录群系'),
      table('sites','地标','flag',['地标名称','所在群系','寻找方式','探索要点'],'尚未收录地标')
    ]
  },
  {
    slug:'mod-list', title:'模组清单', label:'Mods', icon:'cube',
    sections:[table('mods','模组目录','cube',['模组名称','类别','版本','主要功能','留存状态'],'暂无模组记录')]
  },
  {
    slug:'creative-space', title:'创意空间', label:'Ideas', icon:'quill',
    sections:[table('ideas','灵感手记','quill',['标题','分类','构想','关联模组','进度'],'暂无灵感手记')]
  },
  {
    slug:'quest-manager', title:'任务管理', label:'Quests', icon:'scroll', manager:'quests',
    topics:['章节管理','任务流程图','任务列表'],sections:[]
  },
  {
    slug:'shop-manager', title:'商店管理', label:'Shops', icon:'shop', manager:'shops',
    topics:['锻造店','魔法店','食品店'],sections:[]
  }
];

export const pages = [{slug:'',title:'首页',sections:[]}, ...chapters].map((page,i)=>({
  ...page, number:String(i).padStart(2,'0'), url:'./'+(page.slug || 'index')+'.html'
}));
export const contents=pages.slice(1);
