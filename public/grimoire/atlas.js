'use strict';
(() => {
const $=id=>document.getElementById(id);
const spells=window.SPELLS;
const groups=['全部魔法',...new Set(spells.map(s=>s.group))];
const paths={
  book:'M12 6C9 4 5 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-7-1-10 1v14',
  bookmark:'M6 3h12c.6 0 1 .4 1 1v17l-7-4.5L5 21V4c0-.6.4-1 1-1Z',
  moon:'M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13ZM18 3v5m-2.5-2.5h5',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M20 4l-1.5 1.5m-13 13L4 20m14.5-1.5L20 20',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',
  sort:'M3 5h12M3 11h9m-9 6h6M18 6v14m-4-4 4 4 4-4',
  down:'M6 9l6 6 6-6', up:'M5 11l7-7 7 7m-7-6v15',left:'M10 5l-7 7 7 7M3 12h18', right:'M14 5l7 7-7 7M21 12H3',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
  speed:'M4 19a10 10 0 1 1 16 0H4Zm6-3 7-8-4 8Z',
  star:'M12 2c1.8 7.2 3.6 8.2 10 10-6.4 1.9-8.2 3.1-10 10-1.7-6.9-3.6-8.1-10-10 6.4-1.8 8.3-2.8 10-10Z',
  wand:'M3 18l12-12 3 3L6 21H3zM11 10l3 3M7 2v5m-2.5-2.5h5M19 14v6m-3-3h6M19 2h2v2h-2z',
  close:'M6 6l12 12M18 6 6 18',
  play:'M6 3v18l14-9z'
};
const icon=name=>'<svg class="line '+name+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const pixel=(layers,n=18)=>'<svg class="pixel" viewBox="0 0 '+n+' '+n+'" shape-rendering="crispEdges" aria-hidden="true">'+layers.map(([c,d])=>'<path fill="#'+c+'" d="'+d+'"/>').join('')+'</svg>';
const art=[
'<img src="assets/book.svg" width="24" height="23" alt="">',
pixel([['403947','M1 14h2v-2h2v-2H3V8H2V6h3v1h1V6h1V5h1V4h1V3h1V2h1V1h6v6h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h1v3H9v-1H8v-1H7v1H6v1H5v1H1z'],['d7edee','M6 8l6-6h4v4l-6 6z'],['7994ac','M8 10l8-8v4l-6 6z'],['fffdf6','M7 8l6-6h3l-8 8z'],['ed9e3b','M3 7h2l6 6v2h-1l-7-7zM2 14h2v2H2z'],['ac6d3d','M4 13l2-2 1 1-2 2z'],['ffdb66','M6 9h2v2H6zM12 13h2v2h-2z']]),
pixel([['965723','M8 0h2v3h1v2h2v2h2v1h3v2h-3v1h-2v2h-2v2h-1v3H8v-3H7v-2H5v-2H3v-1H0V8h3V7h2V5h2V3h1z'],['ffb52b','M8 3h2v3h2v2h3v2h-3v2h-2v3H8v-3H6v-2H3V8h3V6h2z'],['fff9bd','M8 4h1v3h1v1h2v1H9v3H8V9H5V8h2V7h1z'],['d99733','M14 1h1v3h-1zM13 2h3v1h-3zM2 13h1v3H2zM1 14h3v1H1z']]),
pixel([['244740','M9 1h4v2h2v2h-3v2h1v2h1v2h2v1h2v3h-3v1H4v-1H1v-3h2v-1h1V9h1V7h1V5h1V3h2z'],['419d80','M9 2h4v1h-2v4h1v2H6V7h1V5h1V3h1zm-4 9h8v1h2v1h2v1h-3v1H4v-1H2v-1h2v-1h1z'],['24645b','M10 3h1v4h1v2H9V6h1zm-1 9h6v1h2v1h-4v1H7v-1h2z'],['fac35b','M5 9h8v2H5zM2 4h1v2H2zm6 0h1v1H8z'],['fff5bf','M7 9h2v2H7z']]),
pixel([['975332','M2 6h12v1h3v5h-2v1h-2v2h-1v1h-1v1H5v-1H4v-1H3v-3H2z'],['fff5cf','M3 7h10v4h-1v3h-1v1H5v-1H4v-3H3zm11 1h2v3h-2z'],['de9547','M3 7h10v2H3zm1 4h8v2h-1v1H5v-1H4z'],['985331','M4 7h8v1H4z'],['efba68','M5 11h3v2H5zM9 2h2v2H9zM5 1h2v2H5zM6 3h2v2H6z']]),
pixel([['71323a','M7 0h2v1h2v2h2v2h1v2h2v2h1v5h-2v2h-3v1H6v-1H4v-2H2V9h1V7h2V5h2z'],['e44e24','M8 2h2v2h2v3h1v2h2v2h1v2h-2v2h-3v1H7v-1H5v-2H3v-2h1V9h2V7h2z'],['ff9b22','M8 6h2v2h1v2h2v4h-2v2H7v-1H5v-4h2V9h1z'],['fff296','M8 10h2v2h1v3H7v-3h1z']])
];
$('dice').innerHTML=pixel([['c79549','M2 2h14v14H2z'],['fff0bc','M2 1h13v1h1v12h-1v1H2v-1H1V2h1z'],['26594c','M4 4h2v2H4zm7 0h2v2h-2zM7 7h3v3H7zm-3 4h2v2H4zm7 0h2v2h-2z']]);
const gem=pixel([['317ba3','M5 0h2v2h2v2h2v2h1v2h-1v2H9v2H7v2H5v-2H3v-2H1V8H0V6h1V4h2V2h2z'],['48beec','M5 2h2v2h2v2h1v2H8v2H7v2H5v-2H4V8H2V6h1V4h2z'],['c0f4fc','M5 2h2v2H5zm-2 2h2v3H3z'],['448ed3','M6 7h4v1H8v2H6z']],14);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('aw.'+k))??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem('aw.'+k,JSON.stringify(v))}catch{}};
const saved=new Set(read('saved',[]));
let shelf=false, group=0, list=read('list',false), filtered=[], current, clip=0, scope=[], launcher, inPage=false;
const dialog=$('detail'), video=$('movie'), gallery=$('gallery');
const setActive=(el,v)=>el.setAttribute('aria-pressed',String(v));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const scrollToY=y=>window.scrollTo({top:y,behavior:reduced.matches?'instant':'smooth'});
function showTheme(){
  const dark=document.documentElement.dataset.theme==='night';
  $('theme').innerHTML=icon(dark?'sun':'moon');
  const msg=dark?'切换日间模式':'切换夜间模式';
  $('theme').title=msg;
  $('theme').setAttribute('aria-label',msg);
}
$('theme').onclick=()=>{
  const root=document.documentElement;
  root.dataset.theme=root.dataset.theme==='night'?'day':'night';
  try{localStorage.setItem('aw.theme',root.dataset.theme)}catch{}
  showTheme();
};
showTheme();
$('schools').innerHTML=groups.map((g,i)=>'<button data-group="'+i+'">'+art[i]+g+'</button>').join('');
const tome=s=>'<span aria-hidden="true" class="tome '+(s.group===groups[2]?'holy':'')+'" style="background-image:url(assets/tomes/'+s.icon+'.png)"></span>';
const time=n=>'0:'+String(Math.round(n)).padStart(2,'0');
function pinState(btn,s){
  const has=saved.has(s.id);
  setActive(btn,has);
  btn.title=(has?'取消收藏':'收藏')+'「'+s.name+'」';
  btn.setAttribute('aria-label',btn.title);
}
function save(s){
  if(saved.has(s.id))saved.delete(s.id);else saved.add(s.id);
  write('saved',[...saved]);
  if(dialog.open)pinState($('pin'),s);
  const pin=$('pin-'+s.id);
  if(pin)pinState(pin,s);
  if(shelf&&!dialog.open)render();
  countSaved();
}
function countSaved(){
 $('savedCount').hidden=!saved.size;
 $('savedCount').textContent=saved.size;
}
function mana(s){
 const u=s.id==='gale'?'/0.5s':(['flight','mirage'].includes(s.id)?'+':'');
 return '<span class="mana" title="'+s.cost+'">'+gem+s.mp+' <small>MP'+u+'</small></span>';
}
const teaser=document.createElement('video');
teaser.muted=true;
teaser.loop=true;
teaser.playsInline=true;
teaser.setAttribute('aria-hidden','true');
let timer;
function stop(){
  clearTimeout(timer);
  if(teaser.parentNode){teaser.pause();teaser.remove();teaser.removeAttribute('src');teaser.load()}
}
function preview(s,box){
 if(navigator.connection?.saveData||s.id==="morgan"||s.id==="excalibur"||reduced.matches||!matchMedia('(hover:hover)').matches||dialog.open)return;
 stop();
 timer=setTimeout(()=>{
  if(!box.isConnected)return;
  teaser.poster='media/'+s.videos[0].key+'.jpg';
  teaser.src='media/'+s.videos[0].key+'.mp4';
  box.append(teaser);
  teaser.play().catch(()=>{});
 },650);
}
function card(s){
 const el=document.createElement('div');
 el.className='card';
 const button=document.createElement('button');
 button.className='entry';
 button.setAttribute('aria-label','查看'+s.name+'实机演示');
 button.innerHTML='<span class="poster"><img src="media/'+s.videos[0].key+'.jpg" loading="lazy" decoding="async" width="640" height="360" alt=""><span class="length">'+icon('play')+time(s.videos[0].seconds)+'</span></span>'+
 '<span class="info">'+tome(s)+'<span class="words"><span class="name">'+s.name+'</span><span class="type">'+s.group+'<span class="diamond"></span>'+s.trait+'</span></span>'+mana(s)+'</span>'+
 '<span class="description">'+s.summary+'</span>';
 button.onmouseenter=()=>preview(s,button.firstElementChild);
 button.onmouseleave=stop;
 button.onclick=()=>openSpell(s,button);
 const pin=document.createElement('button');
 pin.className='save';
 pin.id='pin-'+s.id;
 pin.innerHTML=icon('bookmark');
 pinState(pin,s);
 pin.onclick=()=>save(s);
 el.append(button,pin);
 return el;
}
const norm=t=>t.toLowerCase().replace(/[\s·・]/gu,'');
function render(){
 stop();
 countSaved();
 gallery.classList.toggle('list',list);
 setActive($('gridMode'),!list);
 setActive($('listMode'),list);
 setActive($('all'),!shelf);
 setActive($('shelf'),shelf);
 Array.from($('schools').children).forEach((el,i)=>setActive(el,i===group));
 const q=$('query').value.trim().toLowerCase().split(/\s+/u).map(norm);
 const hasQuery=Boolean(q[0]);
 const src=shelf?spells.filter(s=>saved.has(s.id)):spells;
 filtered=src.filter(s=>{
   if(group&&s.group!==groups[group])return false;
   const text=norm([s.id,s.name,s.summary,s.note,s.keywords,s.equipment,s.trait,s.usage,s.cost,s.group].join('|'));
   return q.every(word=>text.includes(word));
 });
 const sort=$('sort');
 $('sortName').textContent=sort.selectedOptions[0].text;
 if(sort.value==='name')filtered.sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'));
 if(['low','high'].includes(sort.value))filtered.sort((a,b)=>(sort.value==='low'?1:-1)*(a.mp-b.mp));
 $('heading').textContent=shelf?'我的收藏':'魔法图鉴';
 $('english').textContent=shelf?'MY COLLECTION':'SPELL COMPENDIUM';
 $('summary').innerHTML=(shelf?'已收藏 ':'收录 ')+'<strong>'+src.length+'</strong> 种魔法 <span class="diamond"></span> V67 · 720p 实机演示';
 $('random').disabled=!filtered.length;
 gallery.replaceChildren(...filtered.map(card));
 $('result').hidden=!(group||hasQuery);
 $('resultText').textContent=(hasQuery?'“'+$('query').value.trim()+'”  ·  ':'')+(group?groups[group]+'  ·  ':'')+'共 '+filtered.length+' 种魔法';
 $('empty').hidden=!!filtered.length;
 const noSaved=shelf&&!src.length;
 $('empty').querySelector('h2').textContent=noSaved?'还没有收藏魔法':'没有找到对应的魔法';
 $('empty').querySelector('p').textContent=noSaved?'点一下封面右上角的书签，就能把魔法收进这里。':'试试其他分类，或搜索“寒风”“击退”“治疗”等效果。';
}
function reveal(){
 const y=$('catalog').getBoundingClientRect().top-document.querySelector('header').offsetHeight;
 if(y<0)scrollToY(window.scrollY+y);
}
function clearFilters(){
 if(location.search)history.replaceState(null,'',location.pathname+location.hash);
 group=0;
 $('query').value='';
 $('schools').scrollLeft=0;
 render();
}
function switchShelf(v){
 shelf=v;
 clearFilters();
 scrollToY(0);
}
$('schools').onclick=e=>{
 const btn=e.target.closest('button');
 if(!btn)return;
 group=Number(btn.dataset.group);
 btn.scrollIntoView({inline:'nearest',block:'nearest'});
 render();
 reveal();
};
$('all').onclick=$('back').onclick=()=>switchShelf(false);
$('shelf').onclick=()=>switchShelf(true);
$('reset').onclick=clearFilters;
$('sort').onchange=()=>{render();reveal()};
$('query').oninput=()=>{
 const url=new URL(location.href);
 if($('query').value)url.searchParams.set('q',$('query').value);
 else url.searchParams.delete('q');
 history.replaceState(null,'',url);
 render();
 reveal();
};
$('toTop').onclick=()=>scrollToY(0);
for(const mode of ['grid','list'])$(mode+'Mode').onclick=()=>{list=mode==='list';write('list',list);render();reveal()};
$('random').onclick=()=>{if(filtered.length)openSpell(filtered[Math.floor(Math.random()*filtered.length)],$('random'))};
function loadVideo(i){
 clip=i;
 const v=current.videos[i];
 const audible=v.audio;
 video.pause();
 video.poster='media/'+v.key+'.jpg';
 video.src='media/'+v.key+'.mp4';
 video.setAttribute('aria-label',current.name+' · '+v.angle);
 $('vidError').hidden=true;
 video.defaultPlaybackRate=video.playbackRate=Number($('speed').value);
 if(audible&&navigator.userActivation?.isActive&&!video.dataset.quiet)video.muted=false;
 video.play().catch(()=>{if(audible&&video.error===null&&current?.videos[i]===v&&clip===i){video.muted=true;video.play().catch(()=>{})}});
 Array.from($('views').children).forEach((el,j)=>setActive(el,j===i));
 const parentCost=['vollzanbel','rime','thunder','undertide'].includes(current.id);
 $('expense').innerHTML=gem+(parentCost?'V 键 '+current.cost:current.cost);
 const caption=$('captureNote');
 caption.textContent='720p · '+v.fps+' fps · '+(audible?'':'无声');
 if(audible){
   const sound=document.createElement('button');
   function label(){sound.textContent=video.muted?'开启音效':'关闭音效'}
   sound.onclick=()=>{
     video.muted=!video.muted;
     if(video.muted)video.dataset.quiet='1';
     else delete video.dataset.quiet;
     if(video.paused)video.play().catch(()=>{});
     label();
   };
   label();
   video.onvolumechange=label;
   caption.append(sound);
 }else video.onvolumechange=null;
 if(v.tip){
   const tip=document.createElement('p');
   tip.textContent=v.tip;
   caption.append(tip);
 }
}
video.onerror=()=>{if(video.hasAttribute('src'))$('vidError').hidden=false};
$('speed').onchange=()=>{video.defaultPlaybackRate=video.playbackRate=Number($('speed').value)};
video.onratechange=()=>{
 $('speedText').textContent=video.playbackRate+'×';
 const op=Array.from($('speed').options).find(x=>Number(x.value)===video.playbackRate);
 if(op)$('speed').value=op.value;
};
const nearby=d=>scope[(scope.indexOf(current)+d+scope.length)%scope.length];
function display(s,initial=0){
 stop();
 current=s;
 $('spellName').textContent=s.name;
 $('position').textContent=s.group+'　/　'+s.trait;
 $('seal').innerHTML=tome(s);
 $('intro').textContent=s.summary;
 $('expense').innerHTML=gem+s.cost;
 $('equipment').textContent=s.equipment;
 let usage=s.usage;
 if(s.group===groups[1]&&!usage.includes('战斗模式'))usage='进入 Epic Fight 战斗模式。'+usage;
 if(s.group==='元素试演'&&usage.includes('/asterweave preview'))usage=usage.replace('有指令权限','有 2 级指令权限')+' 输入 /asterweave preview off 恢复普攻。';
 $('usage').textContent=usage;
 $('note').textContent=s.note;
 $('views').replaceChildren(...s.videos.map((v,i)=>{
    const el=document.createElement('button');
    el.textContent=v.angle||'实机演示';
    el.disabled=s.videos.length===1;
    el.onclick=()=>{
      history.replaceState(null,'','#'+s.id+'/'+v.key);
      loadVideo(i);
    };
    return el;
 }));
 $('pin').innerHTML=icon('bookmark');
 pinState($('pin'),s);
 $('prev').querySelector('span').textContent=nearby(-1).name;
 $('next').querySelector('span').textContent=nearby(1).name;
 document.querySelector('.paging').hidden=scope.length<2;
 if(!dialog.open){dialog.showModal();document.body.classList.add('locked');$('close').focus({preventScroll:true})}
 dialog.scrollTop=0;
 loadVideo(initial);
 document.title=s.name+' · 魔法图鉴';
}
function openSpell(s,btn){
 launcher=btn;
 scope=[...filtered];
 inPage=true;
 history.pushState(null,'','#'+s.id);
 display(s);
}
function step(d){
 if(scope.length<2)return;
 const s=nearby(d);
 history.replaceState(null,'','#'+s.id);
 display(s);
}
function dismiss(){
 if(inPage){history.back();return}
 history.replaceState(null,'',location.pathname+location.search);
 closeDialog();
}
function closeDialog(){
 if(!dialog.open)return;
 video.pause();video.removeAttribute('src');video.load();
 dialog.close();
 document.body.classList.remove('locked');
 if(shelf)render();
 if(launcher?.isConnected)launcher.focus({preventScroll:true});
 document.title='魔法图鉴 · 葬送的魔法 Asterweave';
}
function route(){
 const [id,part]=location.hash.slice(1).split('/');
 const s=spells.find(o=>o.id===id);
 if(!s){closeDialog();return}
 scope=filtered.includes(s)?[...filtered]:[...spells];
 const index=s.videos.findIndex(v=>v.key===part||(part==='basic'&&v.key.includes('basic')));
 display(s,Math.max(0,index));
}
$('pin').onclick=()=>save(current);
$('prev').onclick=()=>step(-1);
$('next').onclick=()=>step(1);
$('close').onclick=dismiss;
dialog.oncancel=e=>{e.preventDefault();dismiss()};
dialog.onclick=e=>{
 const r=dialog.getBoundingClientRect();
 if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dismiss();
};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,video'))return;
 if(dialog.open){
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
   if(e.code==='Space'&&e.target===dialog){e.preventDefault();if(video.paused)video.play();else video.pause()}
 }else if(e.key==='/'){e.preventDefault();$('query').focus()}
});
window.addEventListener('hashchange',route);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
$('query').value=new URLSearchParams(location.search).get('q')||'';
render();
route();
})();
