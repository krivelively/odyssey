(() => {
  const byId=id=>document.getElementById(id);
  const menu=byId('menu'),dialog=byId('finder');
  const query=byId('query'),results=byId('results');
  const drawer=byId('navDrawer'), shade=byId('shade');
  const links=[...drawer.querySelectorAll('[data-entry]')];
  const previews=[...drawer.querySelectorAll('.peek')];
  // Very brief taps and keyboard activations can miss the CSS :active frame.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // One press per gesture. Keep even fast taps visible for a few frames.
  const controls='button,a';
  const held=new Map();
  const releases=new WeakMap();
  function down(key,target){
    const el=target.closest(controls);
    if(!el || reduced.matches || held.has(key))return;
    clearTimeout(releases.get(el));
    held.set(key,{el,time:performance.now()});
    el.classList.add('pressing');
  }
  function up(key){
    const press=held.get(key);
    if(!press)return;
    held.delete(key);
    const {el,time}=press;
    releases.set(el,setTimeout(()=>el.classList.remove('pressing'),Math.max(0,90-performance.now()+time)));
  }
  document.addEventListener('pointerdown',e=>{if(e.button===0)down(e.pointerId,e.target)},true);
  for(const name of ['pointerup','pointercancel'])document.addEventListener(name,e=>up(e.pointerId),true);
  document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')down(e.code,e.target)},true);
  document.addEventListener('keyup',e=>up(e.code),true);
  window.addEventListener('blur',()=>held.forEach((_,key)=>up(key)));
  let pendingPage;
  drawer.addEventListener('click',e=>{
    const link=e.target.closest('a');
    if(!link || reduced.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button!==0)return;
    e.preventDefault();
    if(link.dataset.entry)preview(links.indexOf(link));
    // Let the row settle before the destination replaces the document.
    clearTimeout(pendingPage);
    pendingPage=setTimeout(()=>location.assign(link.href),165);
  });
  const active=Math.max(0,links.findIndex(a=>a.hasAttribute('aria-current')));
  const expanded=()=>menu.getAttribute('aria-expanded')==='true';
  function preview(index) {
    links.forEach((a,i)=>a.classList.toggle("highlight",i===index));
    previews.forEach((panel,i)=>panel.classList.toggle('highlight',i===index));
  }
  links.forEach((link,i)=>{
    link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview(i)});
    link.onfocus=()=>preview(i);
  });
  function showMenu(open) {
    if(open===expanded())return;
    clearTimeout(pendingPage);
    if(open){
      drawer.scrollTop=0;
      const shops=links.findIndex(a=>a.dataset.entry==='shop-manager');
      if(shops>=0) {
        try {
          const names=OdysseyRecords.read('shops').map(s=>s.name);
          previews[shops].querySelector('p').textContent=names.slice(0,3).map(n=>n.length>10?n.slice(0,10)+'…':n).join(' · ')+(names.length>3?' 等 '+names.length+' 家':'');
        } catch { /* Retain the static preview if storage is unavailable. */ }
      }
      preview(active);

    } else if(drawer.contains(document.activeElement)) menu.focus({preventScroll:true});
    menu.setAttribute('aria-expanded',String(open));
    drawer.inert=!open;
    drawer.setAttribute('aria-hidden',String(!open));
    document.querySelectorAll('main,footer').forEach(el=>el.inert=open);
  }
  menu.onclick=()=>showMenu(!expanded());
  shade.onclick=()=>showMenu(false);
  menu.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){
      e.preventDefault();showMenu(true);links[active].focus({preventScroll:true});
    }
  });
  drawer.addEventListener('keydown',e=>{
    const i=links.indexOf(e.target);
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    links[(i+(e.key==='ArrowDown'?1:-1)+links.length)%links.length].focus();
  });
  window.addEventListener('pagehide',()=>showMenu(false));
  const list=JSON.parse(results.dataset.search);
  function search(){
    const term=query.value.trim().toLowerCase();
    results.replaceChildren();
    const seen=new Set();
    const items=term ? [...list, ...OdysseyRecords.searchEntries()] : list;
    for(const [name,section,url,terms] of items){
      if(!term && url.includes('#'))continue;
      if(term && ![name,section,terms].join(' ').toLowerCase().includes(term))continue;
      if(seen.has(url))continue;
      seen.add(url);
      const link=document.createElement('a');
      const meta=document.createElement('span');
      meta.textContent=section;
      link.href=url;
      link.append(name,meta);
      link.onclick=()=>dialog.close();
      results.append(link);
    }
    if(!results.childElementCount)results.innerHTML='<p>没有找到相关篇章或条目。</p>';
    results.scrollTop=0;
  }
  byId('find').onclick=()=>{
    showMenu(false);query.value='';search();dialog.showModal();query.focus();
  };
  byId('dismiss').onclick=()=>dialog.close();
  query.oninput=search;
  query.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Enter')results.querySelector('a')?.click();
    if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('a')?.focus()}
    if(e.key==='Escape'){e.preventDefault();dialog.close()}
  };
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')showMenu(false);
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();
      if(!dialog.open)byId('find').click();
    }
  });

  // The fragment is the source of truth for the chapter's selected register.
  const tabs=[...document.querySelectorAll('[role="tab"]')];
  if(!tabs.length)return;
  function select(animate){
    const dest=byId(location.hash.slice(1));
    const panel=dest?.closest('[role="tabpanel"]');
    const selected=panel?.id || tabs[0].getAttribute('aria-controls');
    for(const tab of tabs){
      const id=tab.getAttribute('aria-controls');
      const match=id===selected;
      tab.setAttribute('aria-selected',String(match));
      tab.tabIndex=match?0:-1;
      const sheet=byId(id);
      sheet.hidden=!match;
      sheet.classList.toggle('showing',match && animate);
    }
    if(dest?.matches('.guide-list a'))panel.querySelector('figure')?.scrollIntoView({block:'nearest'});
    if(dest?.matches('tr'))dest.scrollIntoView({block:'center'});
  }
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>{
      if(tab.getAttribute('aria-selected')==='true')return;
      history.pushState(null,'','#'+tab.getAttribute('aria-controls'));
      select(true);
    };
    tab.onkeydown=e=>{
      const next={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
      if(next==null)return;
      e.preventDefault();
      tabs[next].focus({preventScroll:true});
      tabs[next].click();
    };
  });
  window.addEventListener('hashchange',()=>select(true));
  select(false);
})();
