// Coordinates are percentages for compatibility with earlier Odyssey backups.
function createQuestGraph({chapter,select,move,arrange}) {
  const el=id=>document.getElementById(id);
  const map=el('map'), viewport=el('viewport'), nodes=el('nodes'), svg=el('edges');
  const paths=svg.querySelector('g');
  const w=148,h=84, dx=188,dy=120;
  let zoom=1, drag=null;
  const titles={main:'主线',side:'支线',gate:'门禁'};
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  function size(group){
    return {W:group.width||584,H:group.height||452};
  }
  function coords(n,group){
    const {W,H}=size(group);
    return {x:clamp(Math.round(n.x*W/100),w/2+6,W-w/2-6),
            y:clamp(Math.round(n.y*H/100),h/2+6,H-h/2-6)};
  }
  function place(group,parent){
    let {W,H}=size(group);
    const occupied=group.nodes.map(n=>coords(n,group));
    const free=(x,y)=>occupied.every(p=>Math.abs(x-p.x)>w+10 || Math.abs(y-p.y)>h+10);
    if(parent){
      const start=coords(parent,group), x=start.x+dx;
      if(x+w/2+10<=W && free(x,start.y))return {x:x/W*100,y:start.y/H*100};
    }
    for(let y=74;y<=H-52;y+=dy){
      for(let x=96;x<=W-82;x+=dx)if(free(x,y))return {x:x/W*100,y:y/H*100};
    }
    group.height=H+dy;
    group.nodes.forEach(n=>n.y*=H/group.height);
    return {x:96/W*100,y:(H+dy/2)/group.height*100};
  }
  function tidy(group){
    const layers=OdysseyRecords.layers(group.nodes);
    group.width=Math.max(584,layers.length*dx+20);
    group.height=Math.max(452,...layers.map(column=>column.length*dy+20));
    layers.forEach((column,i)=>column.forEach((n,j)=>{
      n.x=50+(i-(layers.length-1)/2)*dx/group.width*100;
      n.y=50+(j-(column.length-1)/2)*dy/group.height*100;
    }));
  }
  function drawEdges(selected,preview){
    const g=chapter();
    const positions=new Map(g.nodes.map(n=>[n.id,coords(n.id===preview?.id ? preview : n,g)]));
    const parts=[];
    for(const target of g.nodes)for(const parent of target.prereqs){
      const a=positions.get(parent),b=positions.get(target.id);
      const sx=Math.sign(b.x-a.x),sy=Math.sign(b.y-a.y);
      const vertical=Math.abs(b.x-a.x)<w+12 && Math.abs(b.y-a.y)>h;
      const px=vertical?0:sx*(w/2+1),py=vertical?sy*(h/2+1):0;
      const x=a.x+px,y=a.y+py,X=b.x-px,Y=b.y-py;
      const cx=vertical?0:(X-x)/2, cy=vertical?(Y-y)/2:0;
      const line=document.createElementNS('http://www.w3.org/2000/svg','path');
      line.setAttribute('d','M'+x+' '+y+' C'+(x+cx)+' '+(y+cy)+' '+(X-cx)+' '+(Y-cy)+' '+X+' '+Y);
      line.setAttribute('marker-end','url(#tip)');
      if(selected===parent || selected===target.id)line.classList.add('linked');
      parts.push(line);
    }
    paths.replaceChildren(...parts);
  }
  function setPosition(btn,n){
    const p=coords(n,chapter());
    btn.style.left=(p.x-w/2)+'px';
    btn.style.top=(p.y-h/2)+'px';
  }
  function resize(){
    const {W,H}=size(chapter());
    map.style.width=Math.round(W*zoom)+'px';
    map.style.height=Math.round(H*zoom)+'px';
    for(const layer of [nodes,svg]){
      layer.style.width=W+'px';layer.style.height=H+'px';
      layer.style.transform='scale('+zoom+')';
    }
    el('scale').textContent=Math.round(zoom*100)+'%';
    el('more').disabled=zoom>=1.5;
    el('less').disabled=zoom<=.5;
  }
  function paint(selected){
    resize();
    const g=chapter();
    const buttons=g.nodes.map(n=>{
      const btn=document.createElement('button');
      btn.className='task-node '+n.type;
      btn.type='button';btn.dataset.node=n.id;
      btn.setAttribute('aria-pressed',String(n.id===selected));
      btn.title=n.code+' · '+n.title+' · '+n.status;
      const top=document.createElement('span'),code=document.createElement('b'),tag=document.createElement('span');
      code.textContent=n.code;tag.textContent=titles[n.type];
      top.append(code,tag);
      const name=document.createElement('strong');
      name.textContent=n.title;
      btn.append(top,name);
      setPosition(btn,n);
      btn.onclick=e=>{
        if(e.detail && btn.dataset.moved){delete btn.dataset.moved;return}
        select(n.id);
      };
      btn.onpointerdown=e=>{
        if(e.button!==0 || drag)return;
        delete btn.dataset.moved;
        drag={x:e.clientX,y:e.clientY,start:coords(n,g),id:e.pointerId};
        btn.setPointerCapture(e.pointerId);
      };
      btn.onpointermove=e=>{
        if(!drag || drag.id!==e.pointerId || !btn.hasPointerCapture(e.pointerId))return;
        const offsetX=(e.clientX-drag.x)/zoom,offsetY=(e.clientY-drag.y)/zoom;
        if(!drag.to && Math.hypot(offsetX,offsetY)<4)return;
        const {W,H}=size(g);
        const dest={x:clamp(drag.start.x+offsetX,80,W-80)/W*100,y:clamp(drag.start.y+offsetY,48,H-48)/H*100};
        drag.to=dest;
        btn.dataset.moved='1';
        // Preview without writing to the saved model until pointer-up.
        setPosition(btn,dest);
        drawEdges(n.id,{id:n.id,...dest});
      };
      btn.onlostpointercapture=e=>{
        if(!drag || drag.id!==e.pointerId)return;
        const {to}=drag;drag=null;
        if(to)move(n.id,to);
      };
      btn.onpointercancel=()=>{drag=null;setPosition(btn,n);drawEdges(selected)};
      return btn;
    });
    drag=null;
    nodes.replaceChildren(...buttons);
    drawEdges(selected);
  }
  function reveal(id){
    const n=chapter().nodes.find(n=>n.id===id);
    if(!n)return;
    const {x,y}=coords(n,chapter());
    viewport.scrollLeft=x*zoom-viewport.clientWidth/2;
    viewport.scrollTop=y*zoom-viewport.clientHeight/2;
  }
  el('more').onclick=()=>{zoom+=.25;resize()};
  el('less').onclick=()=>{zoom-=.25;resize()};
  el('scale').onclick=()=>{zoom=1;resize()};
  el('layout').onclick=()=>arrange(tidy);
  return {paint,place,reveal};
}