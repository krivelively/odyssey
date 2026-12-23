// Small press-cut ornaments, built at their logical pixel size.
function grid(w,h) {
 const dots=Array.from({length:h},()=>Array(w).fill('.'));
 const put=(x,y,val='#')=>{if(dots[y] && x>=0 && x<w)dots[y][x]=val;};
 function line(x,y,a,b,ink='#'){
   const n=Math.max(1,Math.abs(a-x),Math.abs(b-y));
   for(let i=0;i<=n;i++)put(Math.round(x+(a-x)*i/n),Math.round(y+(b-y)*i/n),ink);
 }
 function chain(points){points.slice(1).forEach(([x,y],i)=>line(...points[i],x,y))}
 function leaf(x,y,a,b,width){
   const n=Math.max(Math.abs(a-x),Math.abs(b-y));
   const vertical=Math.abs(b-y)>Math.abs(a-x);
   for(let j=0;j<=n;j++){
     const t=j/n, r=Math.floor(width*Math.sin(Math.PI*t)**.85);
     const X=Math.round(x+(a-x)*t),Y=Math.round(y+(b-y)*t);
     for(let i=-r;i<=r;i++)put(X+(vertical?i:0),Y+(vertical?0:i));
   }
   if(width>=3)line(x,y,Math.round(x+(a-x)*.57),Math.round(y+(b-y)*.57),'.');
 }
 function stamp(x,y,rows){
   rows.forEach((row,i)=>[...row].forEach((ch,j)=>{if(ch!==' ')put(x+j,y+i,ch)}));
 }
 function path(){
   return dots.map((r,y)=>Array.from(r.join('').matchAll(/#+/g),m=>'M'+m.index+' '+y+'h'+m[0].length+'v1h-'+m[0].length+'z').join('')).join('');
 }
 return {put,line,chain,leaf,stamp,path};
}

function sprig(){
 const {line,chain,leaf,stamp,path}=grid(116,74);
 // Twin stems of the corner border.
 chain([[1,72],[9,66],[15,58],[20,49],[23,38],[24,26],[22,18],[18,13],[13,11],[10,12],[9,15]]);
 chain([[2,72],[11,67],[24,63],[34,56],[41,47],[46,36],[52,30],[56,29],[61,31],[62,34]]);
 chain([[1,73],[29,70],[42,66],[54,60],[66,56],[79,54],[90,56],[94,60],[94,63]]);
 chain([[18,53],[17,42],[14,36],[9,34],[6,36],[6,39]]);
 chain([[24,31],[27,23],[32,18],[36,18],[39,21]]);
 chain([[54,60],[64,59],[69,61],[70,64]]);
 for(const args of [
  [9,67,3,51,2],[13,62,7,46,3],[15,59,13,48,1],[16,56,32,40,3],
  [22,43,31,30,2],[23,35,16,23,2],[23,24,25,9,1],[24,29,36,25,1],
  [26,62,29,52,1],[32,57,36,33,3],[34,56,53,47,2],[43,44,43,33,1],
  [46,38,55,36,1],[17,67,41,60,2],[27,70,51,70,2],[45,65,59,67,1],
  [47,63,63,42,3],[57,59,74,49,2],[71,55,87,46,1],[85,55,104,51,1],
  [78,54,85,60,1],[89,56,111,60,2],[99,54,114,49,1]
 ])leaf(...args);
 const bell=[
  '   ###   ',
  '  #####  ',
  ' ##...## ',
  ' #.....# ',
  ' #.....# ',
  '##.....##',
  '#..#.#..#',
  ' ##.#.## ',
  '    #    '];
 const bud=['  #  ',' ### ','#...#','#...#','##.##','  #  '];
 for(const [x,y] of [[5,14],[2,39],[58,33]])stamp(x,y,bell);
 for(const [x,y] of [[37,21],[68,64],[92,62]])stamp(x,y,bud);
 line(0,73,0,65);line(0,73,9,73);
 return path();
}
export const borderSprig=sprig();
function crest(){
 const {line,chain,leaf,path}=grid(81,25);
 for(const dir of [-1,1]){
  const x=t=>40+dir*t;
  chain([[x(4),15],[x(9),16],[x(15),15],[x(24),11],[x(32),9],[x(40),9]]);
  for(const [a,b,c,d,w] of [[10,16,17,8,1.7],[13,16,27,16,1.7],[19,13,28,6,1.4],[25,11,34,13,1],[31,9,37,6,1]])leaf(x(a),b,x(c),d,w);
  line(x(14),4,x(14),6);line(x(13),5,x(15),5);
 }
 for(let i=0;i<=9;i++){
  const h=[12,8,5,4,3,2,1,1,1,0][i];
  for(const d of [-1,1])line(40+i*d,12-h,40+i*d,12+h);
 }
 line(40,8,40,16,'.');line(39,12,41,12,'.');
 return path();
}
export const seal=crest();