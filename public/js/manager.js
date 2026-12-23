(() => {
  const $=id=>document.getElementById(id);
  const kind=document.querySelector('.desk').dataset.kind;
  const quest=kind==='quests';
  const {key,field,children}=OdysseyRecords.definitions[kind];
  const noun=quest?'任务':'商品', groupNoun=quest?'章节':'商店';
  const editor=$('editor'), input=name=>editor.elements.namedItem(name);
  const mobile=matchMedia('(max-width: 980px)');
  const types={main:'主线',side:'支线',gate:'门禁'};
  const uid=()=>crypto.randomUUID();
  const newGroupId=()=> (quest?'ch-':'shop-')+uid();
  const names=quest?['code','type','status','objective','lore','reward']:['itemId','quantity','currency','price','buyback','stock','enabled','condition','notes'];
  const historyStack=[];
  let groups,groupId,selectedId,returnId,draftParent,dirty=false;
  let lastEdit='',lastTime=0,flow=quest && !mobile.matches && location.hash!=='#tasks';
  let snapshot=null,storageProblem=false,unsaved=false;
  function notice(message=''){
    $('notice').hidden=!message;
    $('notice').textContent=message;
  }
  try {
    snapshot=localStorage.getItem(key);
    groups=OdysseyRecords.read(kind);
  } catch {
    groups=structuredClone(OdysseyRecords.defaults[kind]);
    storageProblem=true;
    notice('本地记录无法读取，暂时只在本页编辑。请在离开前导出 JSON。');
    $('saved').textContent='未保存到浏览器';
  }
  const current=()=>groups.find(g=>g.id===groupId);
  const rows=()=>current()[children];
  const selected=()=>rows().find(i=>i.id===selectedId);
  const pack=()=>JSON.stringify({version:1,[field]:groups});
  function persist(){
    try{
      if(storageProblem || localStorage.getItem(key)!==snapshot)throw Error();
      const next=pack();
      localStorage.setItem(key,next);
      snapshot=next;
      unsaved=false;
      $('saved').textContent='已保存到此浏览器';
      notice();
    }catch{
      unsaved=true;
      $('saved').textContent='尚未保存';
      notice('本地空间不可用或另一标签页修改了记录。请导出当前 JSON 后刷新，避免覆盖其他编辑。');
    }
  }
  function remember(change=''){
    const now=Date.now();
    if(!change || change!==lastEdit || now-lastTime>900){
      historyStack.push({groups:structuredClone(groups),groupId,selectedId:selectedId||returnId});
      if(historyStack.length>30)historyStack.shift();
    }
    lastTime=now;lastEdit=change;
    $('undo').disabled=false;
  }
  function canLeave(){
    return !dirty || confirm('当前'+noun+'有未保存的输入，确定放弃吗？');
  }
  window.addEventListener('beforeunload',e=>{
    if(dirty || unsaved){e.preventDefault();e.returnValue=true}
  });
  window.addEventListener('storage',e=>{
    if(e.key===key && e.newValue!==snapshot)notice('另一标签页已更新本地记录。请刷新载入最新数据，或先导出本页的备份。');
  });
  function setLocation(){
    const route=groupId+(selectedId?'/'+selectedId:'');
    if(location.hash.slice(1)!==route)history.replaceState(null,'','#'+route);
  }
  function locationChanged(){
    if(!canLeave()){setLocation();return}
    const [group,item]=location.hash.slice(1).split('/');
    groupId=(groups.find(g=>g.id===group)||groups[0]).id;
    selectedId=(rows().find(i=>i.id===item)||rows()[0])?.id;
    if(location.hash==='#tasks')flow=false;
    resetFilter();
    render();
    graph?.reveal(selectedId);
  }
  function status(i){
    if(quest)return i.status;
    return !i.enabled?'已下架':i.stock===0?'已售罄':'在售';
  }
  function make(tag,value,cls=''){
    const el=document.createElement(tag);
    el.className=cls;
    if(value!=null)el.textContent=value;
    return el;
  }
  function showGroups(){
    const list=groups.map((group,index)=>{
      const button=make('button',null,'ledger-entry');
      const symbol=$('pic-'+(quest?'book':group.icon)).content.cloneNode(true);
      const caption=make('span');
      caption.append(make('strong',group.name),make('small',(quest?(group.code||'CH.'+String(index+1).padStart(2,'0'))+' · ':'')+group[children].length+' '+noun));
      button.append(symbol,caption);
      button.setAttribute('aria-pressed',String(group.id===groupId));
      button.onclick=()=>{
        if(group.id===groupId||!canLeave())return;
        groupId=group.id;
        selectedId=rows()[0]?.id;
        resetFilter();render();
        graph?.reveal(selectedId);
      };
      return button;
    });
    $('groups').replaceChildren(...list);
    $('groupTitle').textContent=current().name;
    updateTotals();
  }
  function updateTotals(){
    const all=groups.flatMap(g=>g[children]);
    $('total').textContent=groups.length+' 个'+groupNoun+' · '+all.length+' 个'+noun;
    const goal=quest?'已实装':'在售';
    $('summary').textContent=goal+' '+all.filter(i=>status(i)===goal).length+' / '+all.length;
  }
  function resetFilter(){
    $('filter').value='';
    $('filterState').value='';
  }
  function selectItem(id){
    if(!canLeave())return;
    selectedId=id;
    render();
    if(mobile.matches)$('inspector').scrollIntoView({block:'start'});
  }
  const graph=!quest ? null : createQuestGraph({
    chapter:current,select:selectItem,
    move(id,point){
      remember();
      Object.assign(rows().find(n=>n.id===id),point);
      persist();
      graph.paint(selectedId);
    },
    arrange(tidy){
      remember();tidy(current());persist();graph.paint(selectedId);graph.reveal(selectedId);
    }
  });
  function showList(){
    const term=$('filter').value.trim().toLowerCase(), filter=$('filterState').value;
    const records=rows().filter(i=>(!filter||status(i)===filter) &&
      [i.title,i.code,i.itemId].some(v=>v?.toLowerCase().includes(term)));
    const buttons=records.map(i=>{
      const btn=make('button',null,'record');
      btn.setAttribute('aria-pressed',String(i.id===selectedId));
      const values=quest?[i.code,i.title,types[i.type],i.status]:
        [i.title,i.price+' '+i.currency,i.stock??'不限',status(i)];
      const labels=quest?['编号','任务','类型','状态']:['商品','售价','库存','状态'];
      values.forEach((v,index)=>{
        const cell=make('span',v);
        cell.dataset.label=labels[index];
        if(!quest && !index)cell.append(make('small',(i.itemId?i.itemId+' · ':'')+'× '+i.quantity));
        btn.append(cell);
      });
      btn.onclick=()=>selectItem(i.id);
      return btn;
    });
    const miss=!!rows().length&&!records.length;
    if(miss)buttons.push(make('p','没有匹配的'+noun,'no-match'));
    $('rows').replaceChildren(...buttons);
    $('clearFilter').hidden=!miss;
  }
  function showWorkspace(){
    const empty=!rows().length;
    $('blank').hidden=!empty;
    $('inventory').hidden=flow;
    if(quest){
      $('flow').setAttribute('aria-pressed',String(flow));
      $('list').setAttribute('aria-pressed',String(!flow));
      $('layout').hidden=!flow;
      $('layout').disabled=empty;
      $('graph').hidden=!flow||empty;
      if(flow)graph.paint(selectedId);
    }
    if(!flow)showList();
  }
  function nextCode(){
    let i=1;
    const prefix=String(groups.indexOf(current())+1).padStart(2,'0')+'-';
    while(rows().some(n=>n.code===prefix+String(i).padStart(2,'0')))i++;
    return prefix+String(i).padStart(2,'0');
  }
  function showPrereqs(active){
    const items=rows().filter(n=>n.id!==selectedId);
    const labels=items.map(n=>{
      const label=make('label'),check=make('input');
      check.type='checkbox';check.name='prereq';check.value=n.id;
      check.checked=active.includes(n.id);
      label.append(check,make('span',n.code+' · '+n.title));
      return label;
    });
    $('prereqs').replaceChildren(...labels);
    if(!items.length)$('prereqs').textContent='暂无其他任务';
  }
  function showEditor(prefill){
    const data=selected();
    const value=data||prefill||{};
    editor.reset();
    dirty=!!prefill;
    $('saved').textContent=dirty?'新'+noun+'待提交':unsaved?'尚未保存':storageProblem?'未保存到浏览器':snapshot?'已保存到此浏览器':'仅保存在此浏览器';
    $('editorTitle').textContent=(data?'编辑':'新建')+noun;
    $('remove').hidden=$('extra').hidden=!data;
    $('cancel').hidden=!!data||!rows().length;
    $('saveItem').textContent=data?'保存修改':quest?'创建任务':'添加商品';
    $('invalid').hidden=true;
    for(const name of ['title',...names]){
      if(value[name]!=null)input(name).value=value[name];
    }
    if(quest){
      if(!prefill)draftParent=undefined;
      if(!data)input('code').value=nextCode();
      showPrereqs(value.prereqs||[]);
    }
  }
  function render(prefill){
    lastEdit='';
    showGroups();
    showWorkspace();
    showEditor(prefill);
    setLocation();
  }
  function draft(values){
    if(!canLeave())return;
    returnId=selectedId||returnId;
    selectedId=undefined;
    draftParent=values?.prereqs?.[0];
    resetFilter();render(values);
    input('title').focus({preventScroll:true});
    if(mobile.matches)$('inspector').scrollIntoView({block:'start'});
  }
  function readEditor(){
    const fd=new FormData(editor);
    const val=k=>String(fd.get(k)??'').trim();
    const need=k=>{if(!val(k))throw Error('请填写'+input(k).labels[0].firstChild.textContent);return val(k)};
    const title=need('title');
    if(quest){
      const code=need('code'),prereqs=fd.getAll('prereq');
      if(rows().some(n=>n.id!==selectedId && n.code===code))throw Error('本章已有相同编号');
      const record={title,code,prereqs,type:val('type'),status:val('status'),objective:val('objective'),lore:val('lore'),reward:val('reward')};
      if(selectedId)OdysseyRecords.layers(rows().map(n=>n.id===selectedId?{...n,prereqs}:n));
      return record;
    }
    const number=k=>val(k)===''?null:Number(val(k));
    return {title,itemId:val('itemId'),currency:need('currency'),quantity:number('quantity'),price:number('price'),
      stock:number('stock'),buyback:number('buyback'),enabled:val('enabled')==='true',condition:val('condition'),notes:val('notes')};
  }
  function save(explicit,fieldName){
    const data=selected();
    const error=text=>{
      $('invalid').hidden=false;
      $('invalid').textContent=text;
      $('saved').textContent='有未保存的输入';
    };
    if(!editor.checkValidity()){error('请检查必填项与数字范围');return}
    let values;
    try{values=readEditor()}catch(e){error(e.message);return}
    $('invalid').hidden=true;
    if(data){
      const changed=Object.keys(values).some(k=>JSON.stringify(data[k])!==JSON.stringify(values[k]));
      if(changed){
        remember(data.id+'-'+fieldName);
        Object.assign(data,values);
      }
      if(explicit)resetFilter();
    }else{
      remember();
      const entry={id:uid(),...values};
      if(quest)Object.assign(entry,graph.place(current(),rows().find(n=>n.id===draftParent)));
      rows().push(entry);
      selectedId=entry.id;
      resetFilter();
    }
    dirty=false;
    persist();
    if(!data||explicit){
      render();graph?.reveal(selectedId);
      if(mobile.matches && !data)$('groupTitle').scrollIntoView({block:'start'});
    }else{
      showWorkspace();
      updateTotals();
    }
  }
  editor.oninput=e=>{
    dirty=true;
    if(!selectedId){$('saved').textContent='新'+noun+'待提交';return}
    save(false,e.target.name);
    if(e.target.name==='prereq' && !$('invalid').hidden && $('invalid').textContent.includes('循环')){
      e.target.checked=!e.target.checked;
      const message=$('invalid').textContent;
      save(false,'prereq');
      $('invalid').hidden=false;$('invalid').textContent=message;
    }
  };
  editor.onsubmit=e=>{e.preventDefault();save(true)};
  $('filter').oninput=showList;
  $('filterState').onchange=showList;
  $('clearFilter').onclick=()=>{resetFilter();showList()};
  $('newItem').onclick=$('firstItem').onclick=()=>{
    if(!selectedId){
      $('inspector').scrollIntoView({block:'nearest'});
      input('title').focus({preventScroll:true});return;
    }
    draft();
  };
  $('cancel').onclick=()=>{selectedId=rows().find(i=>i.id===returnId)?.id||rows()[0]?.id;render()};
  $('duplicate').onclick=()=>draft({...selected(),title:selected().title.slice(0,75)+' 副本'});
  if(quest){
    $('nextTask').onclick=()=>draft({prereqs:[selectedId]});
    $('flow').onclick=()=>{flow=true;showWorkspace();graph.reveal(selectedId)};
    $('list').onclick=()=>{flow=false;showWorkspace()};
  }
  $('remove').onclick=()=>{
    const i=rows().indexOf(selected());
    const count=quest?rows().filter(n=>n.prereqs.includes(selectedId)).length:0;
    if(!confirm('确定删除「'+selected().title+'」？'+(count?'将解除 '+count+' 个后续任务的前置关联。':'')))return;
    remember();
    rows().splice(i,1);
    if(quest)rows().forEach(n=>n.prereqs=n.prereqs.filter(id=>id!==selectedId));
    selectedId=(rows()[i]||rows().at(-1))?.id;
    persist();render();
  };
  let editing=false;
  const nameForm=$('groupForm'),groupInput=nameForm.elements.groupName;
  function nameDialog(edit){
    if(!canLeave())return;
    editing=edit;
    $('nameTitle').textContent=(edit?'编辑':'新建')+groupNoun;
    $('removeGroup').hidden=!edit;
    $('removeGroup').disabled=groups.length<2;
    $('removeGroup').title=groups.length<2?'至少保留一个'+groupNoun:'';
    groupInput.value=edit?current().name:'';
    groupInput.setCustomValidity('');
    $('nameDialog').showModal();
    groupInput.select();
  }
  $('addGroup').onclick=()=>nameDialog(false);
  $('editGroup').onclick=()=>nameDialog(true);
  $('dismissGroup').onclick=()=>$('nameDialog').close();
  groupInput.oninput=()=>groupInput.setCustomValidity('');
  nameForm.onsubmit=e=>{
    e.preventDefault();
    const name=groupInput.value.trim();
    if(!name||groups.some(g=>g.name===name && (!editing||g.id!==groupId))){
      groupInput.setCustomValidity(!name?'请输入名称':'已有同名'+groupNoun);
      groupInput.reportValidity();return;
    }
    remember();
    if(editing)current().name=name;
    else{
      groupId=newGroupId();
      let i=1;
      const code=()=> 'CH.'+String(i).padStart(2,'0');
      while(groups.some(g=>g.code===code()))i++;
      groups.push({id:groupId,name,[children]:[],...(quest?{code:code()}:{icon:'shop'})});
      selectedId=undefined;
    }
    $('nameDialog').close();
    resetFilter();persist();render();
  };
  $('removeGroup').onclick=()=>{
    if(groups.length<2||!confirm('删除「'+current().name+'」及其中的 '+rows().length+' 个'+noun+'？'))return;
    remember();
    groups=groups.filter(g=>g.id!==groupId);
    groupId=groups[0].id;selectedId=rows()[0]?.id;
    $('nameDialog').close();
    resetFilter();persist();render();
  };
  $('undo').onclick=()=>{
    if(!historyStack.length||!canLeave())return;
    ({groups,groupId,selectedId}=historyStack.pop());
    if(!selected())selectedId=rows()[0]?.id;
    $('undo').disabled=!historyStack.length;
    resetFilter();persist();render();graph?.reveal(selectedId);
  };
  $('export').onclick=()=>{
    if(dirty&&!confirm('未提交的表单不会包含在备份里，仍然导出已保存的数据吗？'))return;
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([pack()],{type:'application/json'}));
    link.download='odyssey-'+kind+'-'+new Date().toISOString().slice(0,10)+'.json';
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
  };
  $('import').onclick=()=>$('file').click();
  $('file').onchange=async e=>{
    const file=e.target.files[0];
    e.target.value='';
    if(!file)return;
    try{
      const next=OdysseyRecords.parse(kind,JSON.parse(await file.text()));
      const count=next.reduce((sum,g)=>sum+g[children].length,0);
      if(!confirm('导入 '+next.length+' 个'+groupNoun+'、'+count+' 个'+noun+'，将替换当前全部'+groupNoun+'及未提交的表单。确认继续？'))return;
      remember();groups=next;
      groupId=groups[0].id;selectedId=rows()[0]?.id;
      resetFilter();persist();render();
    }catch(err){alert('未导入，现有数据保持不变。'+(err instanceof SyntaxError?'文件不是有效的 JSON。':err.message))}
  };
  window.addEventListener('pageshow',e=>{
    if(e.persisted && !dirty && !unsaved && !storageProblem && localStorage.getItem(key)!==snapshot)location.reload();
  });
  window.addEventListener('hashchange',locationChanged);
  locationChanged();
})();