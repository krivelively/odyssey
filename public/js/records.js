// Public static site. The two ledgers are local to this browser and never sent to GitHub.
const OdysseyRecords = (() => {
  const definitions = {
    quests: { key:'odyssey.quests.v1', field:'questChapters', children:'nodes', page:'quest-manager' },
    shops: { key:'odyssey.shops.v1', field:'shops', children:'items', page:'shop-manager' }
  };
  const defaults = {
    quests: [{id:'ch-01',name:'第一章',code:'CH.01',nodes:[]}],
    shops: ['锻造店','魔法店','食品店'].map((name,i)=>({
      id:['forge','magic-shop','food'][i], name, icon:['forge','staff','food'][i], items:[]
    }))
  };
  function requireValue(test,message){
    if(!test) throw new Error(message);
  }
  function text(value,required=false){
    requireValue(typeof value==='string' && (!required || value.trim()),'名称或文本字段无效');
    return value;
  }
  function unique(rows){
    const ids=new Set();
    for(const row of rows){
      requireValue(typeof row?.id==='string' && /^[a-zA-Z0-9_-]{1,100}$/.test(row.id) && !ids.has(row.id),'编号缺失或重复');
      ids.add(row.id);
    }
    return ids;
  }
  function number(value,min,max,integer=false){
    requireValue(Number.isFinite(value) && value>=min && value<=max &&
      (integer?Number.isInteger(value):Number(value.toFixed(2))===value),'数量、价格或库存无效');
    return value;
  }
  // Compute longest prerequisite depth and reject cycles, including indirect ones.
  function layers(nodes){
    const incoming=new Map(nodes.map(n=>[n.id,n.prereqs.length]));
    const outgoing=new Map(nodes.map(n=>[n.id,[]]));
    for(const n of nodes)for(const id of n.prereqs){
      requireValue(outgoing.has(id),'前置任务不存在');
      outgoing.get(id).push(n);
    }
    let ready=nodes.filter(n=>!n.prereqs.length);
    const result=[];
    while(ready.length){
      result.push(ready);
      const next=[];
      for(const item of ready)for(const child of outgoing.get(item.id)){
        const left=incoming.get(child.id)-1;
        incoming.set(child.id,left);
        if(left===0)next.push(child);
      }
      ready=next;
    }
    requireValue(!Array.from(incoming.values()).some(n=>n>0),'前置任务形成循环，请重新选择');
    return result;
  }
  function parse(kind,raw){
    const {field,children}=definitions[kind];
    const groups=raw?.[field];
    requireValue(Array.isArray(groups) && groups.length,'没有可用的'+(kind==='quests'?'任务章节':'商店目录'));
    unique(groups);
    return groups.map(group=>{
      const base={id:group.id,name:text(group.name,true)};
      requireValue(Array.isArray(group[children]),'缺少任务或商品列表');
      unique(group[children]);
      if(kind==='quests'){
        const nodes=group.nodes.map(n=>{
          requireValue(['main','side','gate'].includes(n.type) && ['草稿','待配奖励','已实装'].includes(n.status),'任务类型或状态无效');
          requireValue(Array.isArray(n.prereqs) && new Set(n.prereqs).size===n.prereqs.length,'前置任务格式错误');
          requireValue([n.x,n.y].every(v=>Number.isFinite(v)&&v>=0&&v<=100),'任务坐标无效');
          return {id:n.id,title:text(n.title,true),code:text(n.code,true),type:n.type,status:n.status,
            prereqs:n.prereqs,x:n.x,y:n.y,objective:text(n.objective??''),lore:text(n.lore??''),reward:text(n.reward??'')};
        });
        layers(nodes);
        return {...base,code:text(group.code??''),nodes,width:number(group.width??584,480,200000,true),height:number(group.height??452,300,200000,true)};
      }
      const items=group.items.map(i=>{
        requireValue(typeof i.enabled==='boolean','商品上下架状态无效');
        return {id:i.id,title:text(i.title,true),itemId:text(i.itemId??''),currency:text(i.currency,true),
          quantity:number(i.quantity,1,999999,true),price:number(i.price,0,999999999),
          buyback:i.buyback==null?null:number(i.buyback,0,999999999),
          stock:i.stock==null?null:number(i.stock,0,999999999,true),enabled:i.enabled,
          condition:text(i.condition??''),notes:text(i.notes??'')};
      });
      return {...base,icon:['forge','staff','food'].includes(group.icon)?group.icon:'shop',items};
    });
  }
  function read(kind){
    const def=definitions[kind];
    const raw=localStorage.getItem(def.key);
    if(raw!==null)return parse(kind,JSON.parse(raw));
    if(kind==='quests'){
      const legacy=localStorage.getItem('odyssey_codex_state_v1');
      if(legacy && JSON.parse(legacy)?.questChapters?.length)return parse(kind,JSON.parse(legacy));
    }
    return structuredClone(defaults[kind]);
  }
  function searchEntries(){
    const result=[];
    for(const [kind,def] of Object.entries(definitions)){
      try{
        for(const group of read(kind)){
          const url='./'+def.page+'.html#'+group.id;
          result.push([group.name,kind==='quests'?'任务章节':'商店管理',url,'']);
          for(const row of group[def.children])result.push([row.title,group.name,url+'/'+row.id,
            [row.code,row.itemId,row.objective,row.notes].filter(Boolean).join(' ')]);
        }
      }catch{ /* A malformed local backup must not interrupt navigation. */ }
    }
    return result;
  }
  return {definitions,defaults,parse,layers,read,searchEntries};
})();