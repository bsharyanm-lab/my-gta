"use strict";
(() => {
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, hypot = Math.hypot;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const distance = (a,b) => hypot(a.x-b.x,a.y-b.y);
const mix = (a,b,t) => a+(b-a)*t;
const ease = (rate,dt) => 1-Math.exp(-rate*dt);
function random(seed) {
  return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function surface(w,h) {
  const c = document.createElement('canvas');
  c.width=w; c.height=h;
  return c.getContext('2d');
}
function box(c,x,y,w,h,color,r=0) {
  c.fillStyle=color;
  if (!r) c.fillRect(x,y,w,h);
  else {c.beginPath(); c.roundRect(x,y,w,h,r); c.fill()}
}
function oval(c,x,y,w,h,color) {
  c.fillStyle=color; c.beginPath(); c.ellipse(x,y,w,h,0,0,TAU); c.fill();
}
function poly(c,color,...pts) {
  c.fillStyle=color; c.beginPath(); c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.closePath(); c.fill();
}
function line(c,color,w,...pts) {
  c.strokeStyle=color; c.lineWidth=w; c.beginPath(); c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.stroke();
}
function gradient(c,x,y,X,Y,...colors) {
  const g=c.createLinearGradient(x,y,X,Y);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
}
function glow(c,x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  box(c,x-r,y-r,2*r,2*r,g);
}
function palm(c,x,y,h,lean,color) {
  c.save(); c.translate(x,y); c.scale(h/100,h/100);
  poly(c,color,-2.3,1,lean*.65-1.6,-53,lean-1,-100,lean+1,-100,lean*.65+1.6,-53,2.3,1);
  c.translate(lean,-100);
  const rand=random(721);
  for(let i=0;i<16;i++){
    c.save(); c.rotate(i*2.4);c.scale(.54+rand()*.65,.75);
    for(let j=0;j<20;j++){
      const a=j*1.6,b=.033*a*a-.69*a,d=(1-j/21)*(4+rand()*8);
      poly(c,color,a-1,b,a+3,b-1,a+d,b+d*.93,a+1,b+3);
      poly(c,color,a-1,b+1,a+2,b+2,a+d*.5,b-d*.37);
    }
    c.restore();
  }
  c.restore();
}
const ctx=$('world').getContext('2d',{alpha:false});
let W,H,dpr,mode='menu',clock=0;
function skyline(){
  const c=$('skyline').getContext('2d'), rand=random(99);
  c.canvas.width=W*dpr; c.canvas.height=H*dpr;
  const w=W/H*800;
  c.scale(H*dpr/800,H*dpr/800);
  box(c,0,0,w,800,gradient(c,0,0,0,690,'#0c1530','#243764','#555982','#f69461'));
  for(let i=0;i<480;i++)oval(c,rand()*w,rand()*440,rand()*1.25,1,'#e1eaff88');
  glow(c,w*.48,588,270,'#ffb456aa');
  for(let l=0;l<3;l++){
    for(let x=0;x<w*.7;){
      const size=20+rand()*62;
      const y=540+l*35-rand()*(120+90*l);
      const base=['#414369','#262f50','#111d38'][l];
      box(c,x,y,size,740-y,base);
      box(c,x+size*.2,y-9,size*.56,15,base);
      box(c,x+size*.6,y-29,2,30,base);
      if(rand()<.4)oval(c,x+size*.6,y-29,1.6,1.6,'#fa665f');
      box(c,x,y,size*.28,740-y,'#0e12254a');
      for(let f=y+7;f<670;f+=11)for(let k=x+5;k<x+size-4;k+=8){
        if(rand()<.36)box(c,k,f,4+rand()*3,3+rand()*3,rand()<.4?'#ffcd8299':'#a3c7f068');
      }
      x+=size+rand()*6;
    }
  }
  box(c,0,628,w,172,gradient(c,0,628,0,800,'#172441','#101724','#1c2a43'));
  for(let j=0;j<50;j++){
    const y=615+rand()*49;
    line(c,rand()<.6?'#fe94477a':'#ffeebc77',rand()*3,0,y+rand()*170,w*.54,y);
  }
  poly(c,'#0b1429',0,622,w*.52,630,0,720);
  for(let i=0;i<10;i++){
    const x=w*(.46-.49*Math.pow(.72,i)), h=230*Math.pow(.75,i), y=642;
    palm(c,x,y,h*1.8,8,'#0d162a');
    line(c,'#101932',h*.025,x,y,x,y-h,x+h*.09,y-h*1.07,x+h*.25,y-h*1.07);
    glow(c,x+h*.24,y-h*1.07,h*.4,'#ff852589');
    oval(c,x+h*.24,y-h*1.07,h*.055,h*.017,'#fff5bd');
  }
  palm(c,12,677,523,9,'#0b1429');
  palm(c,w*.49,644,316,-4,'#101831');
  for(let i=0;i<12;i++){
    const y=rand()*170+716;
    line(c,['#fd774b','#ffb254','#e42e2c','#a0caff'][i%4],rand()*5+.5,0,y,w*.52,641);
  }
  box(c,0,0,w,800,gradient(c,0,0,0,800,'#050e2144','#08153200','#060c1d40'));
}
// All three images have independent load states. Canvas art is also the loading placeholder.
function figure(c,back=false){
  poly(c,'#162135',-17,55,17,55,14,97,4,97,0,69,-4,97,-14,97);
  for(const s of [-1,1]){
    oval(c,10*s,97,8,3,'#f1e7da');box(c,19*s-3,36,6,25,'#d58a57',3);
  }
  poly(c,'#eee4d9',-17,25,17,25,26,41,17,43,16,59,-16,59,-17,43,-26,41);
  oval(c,0,15,13,15,'#d88b59');oval(c,0,back?14:7,14,back?14:8,'#191722');
  if(!back) {line(c,'#191722',2,-9,16,-3,16);line(c,'#191722',2,3,16,9,16);line(c,'#793e38',1,-3,23,3,23)}
}
function portrait(img){
  document.querySelectorAll('.avatar').forEach(canvas=>{
    const c=canvas.getContext('2d'),s=canvas.width;
    if(img)c.drawImage(img,0,0,s,s);
    else {
      c.save();box(c,0,0,s,s,gradient(c,0,0,0,s,'#172242','#c2825d'));
      c.translate(s/2,s*.06);c.scale(s/49,s/49);figure(c);c.restore();
    }
  });
}
portrait();
function load(path,done){
  const img=new Image();
  img.onload=()=>{if(img.naturalWidth)done(img)};
  img.src=path;
}
load('./avatar.png',portrait);
const sprites=[];
function sprite(index,img,x,y,w,h) {
  if(img.width<x+w || img.height<y+h){x=y=0;w=img.width;h=img.height}
  const c=surface(Math.round(240*w/h),240);
  c.drawImage(img,x,y,w,h,0,0,c.canvas.width,240);
  sprites[index]=c.canvas;
}
load('./player_front.png',img=>sprite(0,img,180,10,550,1651));
load('./player_back.png',img=>sprite(1,img,229,13,522,1574));

const cars=[
  {name:'Vega GT',paint:'#fcb632',price:0,v:272,grip:1,armor:1},
  {name:'Falcon RS',paint:'#61c1dc',price:450,v:303,grip:1.16,armor:1},
  {name:'Titan V8',paint:'#97b487',price:850,v:289,grip:1.06,armor:1.65},
  {name:'Raven X',paint:'#ee5556',price:1400,v:335,grip:1.22,armor:1.24}
];
const upgrades=['Скорость','Дрифт','Прочность','Бег','Нитро'];
const key='nightdrive.v1';
const data={cash:0,record:0,fighter:false,arrows:false,levels:[0,0,0,0,0],owned:[true,false,false,false],selected:0,sound:false};
try{
  const raw=JSON.parse(localStorage.getItem(key));
  if(raw){
    for(const k of ['cash','record'])if(Number.isSafeInteger(raw[k])&&raw[k]>=0)data[k]=raw[k];
    data.levels=data.levels.map((_,i)=>clamp(raw.levels?.[i]|0,0,5));
    data.owned=data.owned.map((v,i)=>v||raw.owned?.[i]===true);
    if(data.owned[raw.selected|0])data.selected=raw.selected|0;
    data.sound=raw.sound===true;
    data.fighter=raw.fighter===true;data.arrows=raw.arrows===true;
  }
}catch{}
function save(){
  try{localStorage.setItem(key,JSON.stringify(data))}catch{}
}
const dollars=n=>'$'+n.toLocaleString('ru-RU');
function stats(){
  $('money').textContent=dollars(data.cash);
  $('best').textContent=data.record+' м';
}
function previewCar(index){
  const c=$('model').getContext('2d'), color=cars[index].paint;
  const roof=[56,63,38,72][index], rear=[125,150,79,159][index];
  c.clearRect(0,0,500,240);
  glow(c,250,169,210,color+'38');
  oval(c,250,190,228,16,'#050b19');
  const paint=gradient(c,0,roof,0,181,color,'#fff1c8',color,color,'#182033');
  poly(c,paint,23,163,28,102,rear-49,98,rear,roof+6,195,roof,281,roof,365,103,450,119,477,140,478,173,29,176);
  poly(c,'#121e32',rear-26,101,rear+8,roof+12,197,roof+7,280,roof+7,344,103);
  poly(c,'#415670',203,roof+11,270,roof+11,317,96,226,96);
  line(c,color,7,192,roof+5,200,101);
  line(c,'#131d31',4,148,150,319,150,343,133);
  line(c,'#ffffffaa',3,29,108,344,108,447,121);
  if(index%2)line(c,color,9,53,110,45,81,18,81,98,81);
  box(c,24,118,41,13,'#ed4143',4);
  poly(c,'#fffada',412,119,450,121,473,139,429,137);
  glow(c,456,131,41,'#ffe88999');
  for(const x of [105,388]){
    for(const [r,col] of [[43,'#0a111d'],[31,'#798398'],[26,'#1c2839'],[10,'#adb5c8']])oval(c,x,166,r,r,col);
    for(let i=0;i<7;i++)line(c,'#8796a7',5,x,166,x+27*cos(i*TAU/7),166+27*sin(i*TAU/7));
  }
}
let selected=data.selected;
function garage(){
  stats();previewCar(selected);
  const model=cars[selected],owned=data.owned[selected];
  $('modelName').textContent=model.name;
  $('spec').textContent=(selected+1)+' / 4   •   '+Math.round(topSpeed(model)*.4)+' км/ч   •   Броня '+Math.round(model.armor*100)+'%';
  $('choose').firstChild.textContent=owned?(selected===data.selected?'В заезд':'Выбрать'):'Купить '+dollars(model.price);
  $('upgrades').replaceChildren();
  upgrades.forEach((title,i)=>{
    const b=document.createElement('button'),lvl=data.levels[i],price=100+lvl*75;
    b.innerHTML=title+'<b>'+(lvl===5?'Макс.':dollars(price))+'</b><i>'+('<em class="full"></em>').repeat(lvl)+'<em></em>'.repeat(5-lvl)+'</i>';
    b.onclick=()=>{
      if(lvl===5)return;
      if(data.cash<price)return shortage(b);
      data.cash-=price;data.levels[i]++;save();garage();
    };
    $('upgrades').append(b);
  });
}
function shortage(button){
  button.animate([{color:'#ef5964',translate:'-4px'},{translate:'4px'},{translate:'0px'}],{duration:280});
  $('money').animate([{color:'#ff5149',transform:'scale(1.2)'},{color:'#fff'}],{duration:750});
}
$('prev').onclick=()=>{selected=(selected+cars.length-1)%cars.length;garage()};
$('next').onclick=()=>{selected=(selected+1)%cars.length;garage()};
$('choose').onclick=()=>{
  if(data.selected===selected)return start();
  if(!data.owned[selected]){
    if(data.cash<cars[selected].price)return shortage($('choose'));
    data.cash-=cars[selected].price;data.owned[selected]=true;
  }
  data.selected=selected;save();garage();
};

// World coordinates are on the road plane. Only the renderer compresses the Y axis.
// One coordinate system for the street, visible roof bounds and collision tests.
const STEP=720, N=8, EDGE=STEP*N, INSET=208, SIDE=STEP-INSET*2, SY=.78;
const paints=['#71aab8','#c5c6cf','#9e4b54','#718095','#68558a','#476857'];
let car,person,active,walking,cam,health,stars,run,shake,hurt,msgTime,model;
let parked,traffic,police,items,particles,tracks,blocks,people,repairs,patrolCar;
let unseen,crashes,boost,boosting,stamina,tired,skidding,repairInside;
const topSpeed=m=>m.v+data.levels[0]*15;
const speed=a=>hypot(a.vx,a.vy);
function vehicle(x,y,a,paint,type) {
  return {x,y,a,paint,type,vx:0,vy:0,turn:0,phase:0,mark:0};
}
function city(){
  const rand=random(72);
  const paint=()=>paints[Math.floor(rand()*paints.length)];
  blocks=[];parked=[];traffic=[];items=[];police=[];particles=[];tracks=[];people=[];repairs=[];
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
    const x=(i-N/2)*STEP,y=(j-N/2)*STEP;
    if(i<N&&j<N){
      const k=(i*3+j*7+Math.floor(i/3)+7)%10;
      const b={x:x+INSET,y:y+INSET,k,solids:[]};
      blocks.push(b);
      const solid=(dx,dy,w,h)=>b.solids.push({x:b.x+dx,y:b.y+dy,w,h});
      if(k===6){ // Park: grass, paths, trees and benches
        for(const u of [18,202])for(const v of [18,202])solid(u,v,84,84);
        solid(28,114,64,16);solid(211,174,64,16);
      }else if(k===7){ // Parking
        for(const a of [42,188,260])parked.push(vehicle(b.x+a,b.y+60,Math.PI/2,paint(),'park'));
      }else if(k>=8){
        solid(0,0,SIDE,122);
        if(k===8)repairs.push({x:b.x+152,y:b.y+212});
        else {solid(46,189,39,66);solid(219,189,39,66)}
      }else solid(0,0,SIDE,SIDE);
      for(let n=0;n<6;n++){
        const s=(n+rand()*.65)*4/6;
        people.push({block:b,s,dir:rand()<.5?1:-1,step:rand()*6,pace:27+rand()*19,
          shirt:['#ca7351','#81adba','#e6ce90','#87977b','#a795c9','#e4e6ed'][Math.floor(rand()*6)],
          skin:rand()>.5?'#ce8f6b':'#986149',panic:0,...pathPoint(b,s)});
      }
    }
    if(j<N){
      if((i+j)%3===1)parked.push(vehicle(x+(rand()<.5?129:-129),y+362,-Math.PI/2,paint(),'park'));
      items.push({x:x+52,y:y+204,type:'cash'});
      if((i+j)%2===0)items.push({x:x-134,y:y+432,type:'box'},{x:x-134,y:y+389,type:'cone'});
    }
    if(i<N){
      if((i+j)%3===2)parked.push(vehicle(x+346,y-129,0,paint(),'park'));
      items.push({x:x+344,y:y+52,type:'cash'});
      if((i+j)%2)items.push({x:x+298,y:y+134,type:'cone'},{x:x+335,y:y+134,type:'cone'});
    }
  }
  for(let i=-N/2;i<=N/2;i++)for(const dir of [-1,1])for(const vertical of [true,false]){
    for(let n=0;n<3;n++){
      const off=STEP*i+(vertical?-1:1)*dir*52;
      const along=-EDGE/2+STEP*(n*2.7+rand());
      const t=vehicle(vertical?off:along,vertical?along:off,Math.atan2(vertical?dir:0,vertical?0:dir),paint(),'auto');
      t.cruise=82+rand()*44;
      t.vertical=vertical;t.dir=dir;
      if(distance(t,car)>450&&!traffic.some(b=>distance(t,b)<105))traffic.push(t);
    }
  }
  // An idle officer can witness theft. No pursuit units exist on a peaceful start.
  patrolCar=vehicle(125,-STEP*1.5,-Math.PI/2,'#d7e0ec','cop');
}
function wallContact(x,y,r,resolve){
  const limit=EDGE/2+156-r;
  if(Math.abs(x)>limit)resolve(-Math.sign(x),0,Math.abs(x)-limit);
  if(Math.abs(y)>limit)resolve(0,-Math.sign(y),Math.abs(y)-limit);
  const i=Math.floor(x/STEP)+N/2,j=Math.floor(y/STEP)+N/2;
  if(i<0||j<0||i>=N||j>=N)return;
  for(const b of blocks[i*N+j].solids){
    const dx=x-clamp(x,b.x,b.x+b.w),dy=y-clamp(y,b.y,b.y+b.h);
    const d=hypot(dx,dy);
    if(d>=r)continue;
    if(d)resolve(dx/d,dy/d,r-d);
    else {
      const u=x-b.x-b.w/2,v=y-b.y-b.h/2;
      if(b.w/2-Math.abs(u)<b.h/2-Math.abs(v))resolve(Math.sign(u)||1,0,b.w/2-Math.abs(u)+r);
      else resolve(0,Math.sign(v)||1,b.h/2-Math.abs(v)+r);
    }
  }
}
function blocked(x,y,r){
  let hit=false;
  wallContact(x,y,r,()=>{hit=true});
  return hit;
}
function clearPath(a,b,r){
  const d=distance(a,b);
  for(let i=10;i<d;i+=12)if(blocked(mix(a.x,b.x,i/d),mix(a.y,b.y,i/d),r))return false;
  return true;
}
const offsets=[0,-22,22];
function discContact(x,y,r,b,resolve) {
  if(Math.abs(x-b.x)>70||Math.abs(y-b.y)>70)return;
  // Closest point on the centerline of the other vehicle's capsule.
  const u=cos(b.a),v=sin(b.a);
  const z=clamp((x-b.x)*u+(y-b.y)*v,-22,22);
  const dx=x-b.x-u*z,dy=y-b.y-v*z,d=hypot(dx,dy);
  if(d<r+23)resolve(d?dx/d:-v,d?dy/d:u,r+23-d,b);
}
function move(a,dt,obstacles) {
  a.x+=a.vx*dt;a.y+=a.vy*dt;
  const foot=a===person,r=foot?15:23;
  let impact=0,other,ram=0;
  function push(nx,ny,depth,b){
    a.x+=nx*(depth+.01);a.y+=ny*(depth+.01);
    const into=a.vx*nx+a.vy*ny;
    const hit=((b?.vx||0)*nx+(b?.vy||0)*ny)-into;
    if(hit>impact){impact=hit;other=b;ram=-into}
    // Deflect an approaching patrol instead of letting it push an idle player indefinitely.
    if(a===active&&b?.type==='cop'&&b!==patrolCar&&hit>50&&!(b.reverse>clock)){
      b.reverse=clock+1;
      b.vx=-nx*84;b.vy=-ny*84;
    }
    if(into<0){a.vx-=nx*into*1.26;a.vy-=ny*into*1.26}
    changed=true;
  }
  let changed;
  for(let pass=0;pass<6;pass++){
    changed=false;
    for(const z of foot?[0]:offsets){
      const x=a.x+(foot?0:z*cos(a.a)),y=a.y+(foot?0:z*sin(a.a));
      for(const b of obstacles)if(b!==a)discContact(x,y,r,b,push);
    }
    // Project onto free ground last, even if a pursuing vehicle pins us.
    for(const z of foot?[0]:offsets){
      wallContact(a.x+(foot?0:z*cos(a.a)),a.y+(foot?0:z*sin(a.a)),r,push);
    }
    if(!changed)break;
  }
  if(a===active&&hurt<=0&&impact>89&&(!foot||other?.type==='cop'||other?.type==='auto')){
    const armor=(foot?1:model.armor)*(1+data.levels[2]*.14);
    health=Math.max(0,health-clamp(impact*.035,5,12)/armor);
    hurt=.7;shake=8;
    for(let i=0;i<12;i++)drop(a.x,a.y,'#ffd174','spark');
    if(!foot&&ram>70&&other){
      if(other.type==='cop')crime();
      else if(other.type==='auto'||other.type==='park'){
        crashes=crashes.filter(t=>clock-t<12);
        crashes.push(clock);
        if(crashes.length>=2){crime();crashes=[]}
      }
    }
  }
}
function vehicles(){
  return [car,...parked,...traffic,...police,...(patrolCar?[patrolCar]:[])];
}
function safeExit(){
  const nearby=vehicles().filter(v=>distance(v,car)<215);
  for(const radius of [53,71,78,100,130,165]){
    for(let i=0;i<32;i++){
      const angle=car.a+Math.PI/2+Math.ceil(i/2)*(i%2?-1:1)*TAU/32;
      const x=car.x+cos(angle)*radius,y=car.y+sin(angle)*radius;
      if(blocked(x,y,18)||!clearPath(car,{x,y},5))continue;
      let free=true;
      for(const b of nearby)discContact(x,y,19,b,()=>{free=false});
      if(free)return {x,y,vx:0,vy:0,face:0,flip:1,step:0};
    }
  }
}
function nearestCar(){
  if(!walking)return null;
  let best=null,range=80;
  for(const v of [car,...parked,...traffic]){
    const d=distance(person,v);
    if(d<=range&&clearPath(person,v,6)){best=v;range=d}
  }
  return best;
}
function swap(){
  if(mode!=='play')return;
  if(walking){
    const target=nearestCar();
    if(!target)return;
    if(target!==car){
      if(!target.mine&&((patrolCar&&distance(target,patrolCar)<480)||police.some(p=>distance(p,target)<480)))crime();
      parked=parked.filter(b=>b!==target);
      traffic=traffic.filter(b=>b!==target);
      car.type='park';parked.push(car);
      car=target;car.type='user';car.mine=true;
      model=car.model||cars[0];
    }
    active=car;person=null;
  }else{
    const spot=safeExit();
    if(!spot)return notice('Нет места для выхода');
    active=person=spot;
  }
  car.vx=car.vy=car.turn=0;
  boosting=skidding=car.braking=false;
  walking=!walking;
  clearInput();controls();
}
function controls(){
  $('game').classList.toggle('walking',walking);
  $('game').classList.toggle('arrows',!walking&&data.arrows);
  $('switch').firstChild.firstChild.setAttribute('href',walking?'#car':'#foot');
  $('switch').lastChild.textContent=walking?'Сесть':'Выйти';
  $('switch').disabled=walking&&!nearestCar();
}
function crime(){
  stars=Math.min(5,stars+1);unseen=0;
  if(patrolCar&&distance(patrolCar,active)<650){
    police.push(patrolCar);
  }
  patrolCar=null;
  showStars();
}
function showStars(){
  $('stars').innerHTML='<span>'+'★'.repeat(stars)+'</span>'+'★'.repeat(5-stars);
  $('profile').classList.toggle('wanted',stars>0);
  $('stars').classList.toggle('escaping',unseen>0);
}
function notice(text){$('notice').textContent=text;msgTime=1.6}
function drop(x,y,color,kind='debris'){
  const mist=kind==='smoke'||kind==='dust';
  const v=mist?32:kind==='spark'?275:157,r=Math.random;
  particles.push({x,y,vx:(r()-.5)*v,vy:(r()-.67)*v,life:kind==='smoke'?.68:.38,color,kind});
}
function drive(dt,steer){
  const gas=pressed('gas','KeyW','ArrowUp'),brake=pressed('brake','KeyS','ArrowDown'),hand=pressed('hand','Space');
  const v=speed(car),skill=data.levels[1]*.08+model.grip;
  const forward=car.vx*cos(car.a)+car.vy*sin(car.a);
  const wants=pressed('nitro','ShiftLeft','ShiftRight','KeyN');
  boosting=wants&&boost>0&&!brake&&!hand&&forward>=-2;
  skidding=hand&&v>66&&Math.abs(steer)>.18;
  if(boosting)boost=Math.max(0,boost-dt*28/(1+.18*data.levels[4]));
  else if(!wants&&hurt<=0&&v>50)boost=Math.min(100,boost+dt*(skidding?24:3.8));
  car.turn=mix(car.turn,steer,ease(8.5,dt));
  const rate=skidding?2.45+.32*skill:2.22-.84*clamp(v/320,0,1);
  car.a+=car.turn*rate*dt*clamp(v/57,0,1)*(forward< -3?-1:1);
  const x=cos(car.a),y=sin(car.a);
  let long=x*car.vx+y*car.vy,side=x*car.vy-y*car.vx;
  side*=Math.exp(-dt*(skidding?1.52/skill:8.5*skill));
  if(brake)long-=dt*(long>0?245:92);
  else if(boosting)long+=dt*290;
  else if(gas)long+=dt*(long<0?175:89+data.levels[0]*6);
  else long=Math.sign(long)*Math.max(0,Math.abs(long)-dt*29);
  const max=topSpeed(model)*(boosting?1.38:1);
  long*=Math.exp(-dt*(hand?1.12:.17));
  if(long>max)long=Math.max(max,long-dt*180);
  long=clamp(long,-107,topSpeed(model)*1.38);
  car.vx=long*x-side*y;car.vy=long*y+side*x;
  car.braking=brake||hand;
  if((skidding||Math.abs(side)>72||brake&&v>130)&&clock-car.mark>.026){
    car.mark=clock;
    for(const s of [-15,15]){
      const px=car.x-x*25-y*s,py=car.y-y*25+x*s;
      tracks.push({x:px,y:py,X:px-car.vx*.052,Y:py-car.vy*.052,time:clock});
      drop(px,py,'#d4d8e1','smoke');
    }
  }
  if(health<34&&clock>(car.puff||0)){
    car.puff=clock+.077;
    drop(car.x+x*28,car.y+y*28,'#121622','smoke');
  }
}
function walk(dt,x,y){
  const sprint=pressed('sprint','ShiftLeft','ShiftRight')&&hypot(x,y)>.1&&!tired;
  stamina=clamp(stamina+dt*(sprint?-17:11),0,100);
  if(stamina===0)tired=true;
  if(stamina>27)tired=false;
  const k=(sprint?199:107)*(1+data.levels[3]*.086)/Math.max(1,hypot(x,y));
  person.vx=mix(person.vx,x*k,ease(17,dt));person.vy=mix(person.vy,y*k,ease(17,dt));
  if(x||y){
    person.face=y<-.24?1:0;person.flip=x<0?-1:1;
    const prev=person.step;
    person.step+=dt*speed(person)*.079;
    if(Math.floor(prev/Math.PI)!==Math.floor(person.step/Math.PI))drop(person.x,person.y,'#e1c4a3','dust');
  }
}
// Give the vehicle closer to the crossing priority. Recheck gaps at 15 Hz.
function trafficLimit(t){
  const u=t.vertical?'y':'x',v=t.vertical?'x':'y';
  let limit=t.cruise;
  function yieldTo(obj,gap){
    const ahead=(obj[u]-t[u])*t.dir;
    if(Math.abs(obj[v]-t[v])<45&&ahead>0)limit=Math.min(limit,Math.max(0,(ahead-gap)*4));
  }
  yieldTo(car,92);
  if(walking)yieldTo(person,66);
  for(const a of parked)if(a.mine)yieldTo(a,92);
  for(const b of traffic){
    if(b===t)continue;
    const dx=(b[u]-t[u])*t.dir,dy=t[v]-b[v];
    if(dx<0||dx>200||Math.abs(dy)>200)continue;
    if(t.vertical===b.vertical){
      if(Math.abs(dy)<40)limit=Math.min(limit,Math.max(0,(dx-94)*4));
    }else if(dy*b.dir>=-70 && dx>58 && dx+(t.vertical?0:1)>dy*b.dir){
      limit=Math.min(limit,Math.max(0,(dx-76)*4));
    }
  }
  return limit;
}
function updateTraffic(dt){
  for(const t of traffic){
    const dx=cos(t.a),dy=sin(t.a);
    if(!t.check||clock>=t.check){
      t.limit=trafficLimit(t);t.check=clock+1/15;
    }
    t.braking=t.limit<t.cruise*.6;
    t.vx=t.limit*dx;t.vy=t.limit*dy;
    t.x+=t.vx*dt;t.y+=t.vy*dt;
    for(const k of ['x','y'])if(Math.abs(t[k])>EDGE/2+86)t[k]=-Math.sign(t[k])*(EDGE/2+85);
  }
}
function pathPoint(b,s){
  const n=SIDE+56,t=s%1,i=Math.floor(s)%4;
  return {x:b.x-28+n*[t,1,1-t,0][i],y:b.y-28+n*[0,t,1,1-t][i]};
}
function pedestrians(dt){
  for(const p of people){
    if(Math.abs(p.x-cam.x)>1400||Math.abs(p.y-cam.y)>960)continue;
    p.panic=Math.max(0,p.panic-dt);
    const threat=(!walking&&speed(car)>105&&distance(p,car)<178)?car:
      police.find(b=>distance(b,p)<235)||traffic.find(b=>Math.abs(p.x-b.x)<158&&Math.abs(p.y-b.y)<158&&speed(b)>100&&distance(p,b)<153);
    if(threat){
      const f=pathPoint(p.block,(p.s+.08)%4),b=pathPoint(p.block,(p.s+3.92)%4);
      p.dir=distance(f,threat)>distance(b,threat)?1:-1;p.panic=1.65;
    }
    const ds=(p.panic?144:p.pace)*dt;
    p.s=(4+p.s+ds*p.dir/(SIDE+56))%4;p.step+=ds*.12;
    const dest=pathPoint(p.block,p.s);
    p.vx=(dest.x-p.x)/dt;p.vy=(dest.y-p.y)/dt;
    p.x=dest.x;p.y=dest.y;
  }
}
function zoomFactor(){return clamp(Math.min(W/915,H/470),.5,2.4)*cam.zoom}
function spawnCop(){
  const z=zoomFactor(),rx=W/(2*z)+90,ry=H/(2*z*SY)+90;
  let best,score=Infinity;
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
    const x=i*STEP-EDGE/2,y=j*STEP-EDGE/2;
    for(const [dx,dy] of [[0,0],[0,STEP/2],[STEP/2,0]]){
      const p={x:x+dx,y:y+dy};
      if(p.x>EDGE/2||p.y>EDGE/2||(Math.abs(p.x-cam.x)<rx&&Math.abs(p.y-cam.y)<ry))continue;
      const d=distance(active,p);
      if(d<370||d>=score||police.some(b=>distance(b,p)<155)||traffic.some(b=>distance(b,p)<95))continue;
      score=d;best=p;
    }
  }
  if(best){
    const p=vehicle(best.x,best.y,Math.atan2(active.y-best.y,active.x-best.x),'#e3e9ee','cop');
    p.phase=police.length*2.7;
    police.push(p);
  }
}
function waypoint(p){
  if(clearPath(p,active,38))return active;
  let best=Infinity,target=active;
  const u=Math.round(p.x/STEP),v=Math.round(p.y/STEP);
  for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++){
    const q={x:i*STEP,y:j*STEP};
    const d=distance(q,p);
    if(d<68||d>STEP*1.25||Math.abs(q.x)>EDGE/2||Math.abs(q.y)>EDGE/2)continue;
    const cost=d+1.32*distance(q,active);
    if(cost<best&&clearPath(p,q,32)){best=cost;target=q}
  }
  return target;
}
function patrol(dt){
  if(!stars){
    if(!patrolCar&&distance(active,{x:125,y:-STEP*1.5})>1700)
      patrolCar=vehicle(125,-STEP*1.5,-Math.PI/2,'#d7e0ec','cop');
    return;
  }
  if(police.length<stars)spawnCop();
  const seen=police.some(p=>distance(p,active)<=650);
  if((seen&&unseen>0)||(!seen&&unseen===0))$('stars').classList.toggle('escaping',!seen);
  unseen=seen?0:unseen+dt;
  if(unseen>=8-1e-8){
    stars=unseen=0;police=[];showStars();notice('Погоня окончена');return;
  }
  for(const p of police){
    if(!p.route||clock>=p.route){
      p.target=waypoint(p);p.route=clock+.23;
    }
    const a=Math.atan2(p.target.y-p.y,p.target.x-p.x);
    const v=walking?105+stars*8:176+stars*20;
    let dx=v*cos(a),dy=v*sin(a);
    for(const b of police)if(p!==b){
      const d=Math.max(1,distance(b,p));
      if(d<132){
        const force=(132-d)*2.65/d;
        dx+=(p.x-b.x)*force;dy+=(p.y-b.y)*force;
      }
    }
    if(p.reverse>clock){dx=-117*cos(p.a);dy=-117*sin(p.a)}
    else {
      const turn=Math.atan2(dy,dx)-p.a;
      p.a+=clamp(Math.atan2(sin(turn),cos(turn)),-3.3*dt,3.3*dt);
    }
    const k=Math.min(1,v/Math.max(1,hypot(dx,dy)));
    p.vx=mix(p.vx,dx*k,ease(4,dt));p.vy=mix(p.vy,dy*k,ease(4,dt));
    const obstacles=parked.filter(b=>Math.abs(b.x-p.x)<115&&Math.abs(b.y-p.y)<115);
    if(walking)obstacles.push(car);
    move(p,dt,obstacles.concat(police,traffic.filter(b=>distance(p,b)<115)));
    if(!p.checkpoint||clock-p.checkpoint.time>.72){
      if(p.checkpoint&&distance(p,p.checkpoint)<28&&!(p.reverse>clock)){
        p.reverse=clock+1;p.route=0;
      }
      p.checkpoint={x:p.x,y:p.y,time:clock};
    }
  }
}
function tick(dt){
  clock+=dt;hurt-=dt;shake*=Math.exp(-9*dt);
  if(msgTime>0&&(msgTime-=dt)<=0)$('notice').textContent='';
  const steer=clamp(stick.x+Number(pressed('turnR','KeyD','ArrowRight'))-Number(pressed('turnL','KeyA','ArrowLeft')),-1,1);
  if(walking)walk(dt,steer,stick.y+Number(pressed('down','KeyS','ArrowDown'))-Number(pressed('up','KeyW','ArrowUp')));
  else drive(dt,steer);
  updateTraffic(dt);patrol(dt);pedestrians(dt);
  const oldX=active.x,oldY=active.y;
  const nearby=vehicles().filter(b=>Math.abs(active.x-b.x)<115&&Math.abs(active.y-b.y)<115);
  move(active,dt,nearby);
  run+=hypot(oldX-active.x,oldY-active.y)/9;
  for(const obj of items){
    if(obj.until>clock||Math.abs(obj.x-active.x)>50||distance(obj,active)>(walking?27:49))continue;
    if(obj.type==='cash'){
      data.cash+=50;save();notice('+$50');obj.until=24+clock;
      for(let i=0;i<8;i++)drop(obj.x,obj.y,'#e4d99e');
    }else if(!walking&&speed(car)>45){
      obj.until=clock+40;shake=4;
      for(let i=0;i<12;i++)drop(obj.x,obj.y,obj.type==='box'?'#d59051':'#ff793d',i%3?'debris':'dust');
    }
  }
  const inBay=!walking&&repairs.some(b=>distance(b,car)<59);
  if(inBay&&!repairInside){health=100;notice('Машина отремонтирована')}
  repairInside=inBay;
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
  particles=particles.filter(p=>p.life>0);
  while(tracks.length&&clock-tracks[0].time>5)tracks.shift();
  const follow=ease(9,dt);
  cam.x=mix(cam.x,active.x+active.vx*.27,follow);
  cam.y=mix(cam.y,active.y+active.vy*.27-(walking?30:0),follow);
  cam.zoom=mix(cam.zoom,walking?1.18:1-speed(car)*.0004-(boosting?.08:0),ease(3.2,dt));
  if(health<=0)endRun();
}
// Cached pavement, architecture and car bodies. Beams are a separate ground pass.
let street;
const roofs=[],bodies=new Map();
function makeStreet(){
  const c=surface(1080,1080),rand=random(7);
  c.scale(1.5,1.5);c.translate(360,360);
  box(c,-360,-360,720,720,'#262d39');
  for(const a of [-1,1])for(const b of [-1,1]){
    c.save();c.scale(a,b);
    box(c,153,153,240,240,'#0e1624',36);
    box(c,158,158,240,240,'#92929b',31);
    box(c,164,164,240,240,'#495261',25);
    for(let i=202;i<360;i+=40){
      line(c,'#222e42aa',1.6,161,i,360,i);
      line(c,'#222e42aa',1.6,i,161,i,360);
      box(c,158,i,6,2,'#303a47');box(c,i,158,2,6,'#303a47');
    }
    c.restore();
  }
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2);
    for(const x of [-4,2])box(c,x,-360,2.4,195,'#c59550');
    for(let j=0;j<4;j++)box(c,98,-360+j*51,2,27,'#aaaeb89c');
    box(c,146,-360,2,188,'#bfcad580');
    for(let j=-128;j<135;j+=18)box(c,j,-153,10,35,'#cbd1d2ac',1);
    box(c,-141,-168,128,4,'#cbd1d2a3');
    poly(c,'#c3cdd18b',-52,-198,-65,-219,-55,-216,-55,-247,-49,-247,-49,-216,-39,-219);
    box(c,-145,-264,14,30,'#121b2a');
    for(let j=0;j<6;j++)box(c,-144,-262+4*j,12,1,'#667281');
    for(const x of [-74,-40]){
      box(c,x,-360,15,720,gradient(c,x,0,x+15,0,'#11162200','#11162240','#11162200'));
    }
    glow(c,127,-187,143,'#ffb6664d');
    glow(c,-143,-278,116,'#88b4ff29');glow(c,-143,442,116,'#88b4ff29');
  }
  for(let i=0;i<36;i++){
    let x=rand()*720-360,y=rand()*720-360;
    if(Math.min(Math.abs(x),Math.abs(y))>126)continue;
    for(let j=0;j<8;j++){
      const u=x+rand()*12-4,v=y+rand()*14-4;
      line(c,'#0d162861',rand()+.4,x,y,u,v);x=u;y=v;
    }
  }
  for(let i=0;i<54000;i++)box(c,rand()*720-360,rand()*720-360,rand()*3,.7+rand(),rand()>.51?'#c5dbff14':'#060d1b32');
  return c.canvas;
}
function makeRoof(k){
  const c=surface(520,720),rand=random(96+k);
  c.scale(2,2);
  const h=100;
  const tint=['#ffbf6a','#8fd6d5','#ff9477','#84a4d5','#ed99a1','#f5ce86'][k];
  c.translate(0,h);
  box(c,0,158,260,102,gradient(c,0,159,0,260,'#0a1422','#3b414e','#141e30'));
  for(let row=0;row<3;row++){
    for(let i=7;i<254;i+=21){
      const y=170+29*row;
      box(c,i-1,y-1,18,21,'#0d1728');
      if(rand()<.74){
        box(c,i+1,y+1,14,16,gradient(c,i,y,i,y+17,tint,tint+'70'));
        box(c,i+7,y,1,16,'#192034');
        glow(c,i+8,y+7,27,tint+'38');
      }
      box(c,i-2,y+19,19,1.5,'#606879');
    }
  }
  box(c,75,221,110,39,'#070d1d');
  box(c,97,232,66,28,'#405069');
  for(const x of [98,130])box(c,x,234,30,26,gradient(c,x,234,x,260,'#101b2c',tint+'85'));
  box(c,47,208,166,28,'#0b121e',3);
  box(c,49,209,162,2,tint);
  c.font='900 16px sans-serif';c.textAlign='center';c.fillStyle=tint;
  c.fillText(['M O T E L','O A S I S','R E C O R D S','S T A R','C L U B','NIGHT  MART'][k],130,228);
  glow(c,130,236,64,tint+'30');
  c.translate(0,-h);
  box(c,0,0,260,260,'#525e74',3);
  box(c,4,5,252,252,'#131d31');
  box(c,9,13,244,240,gradient(c,0,0,255,255,'#333e50','#192435'));
  for(let i=0;i<5;i++){
    box(c,9,28+i*48,244,1,'#131d3277');
    box(c,28+i*48,13,1,240,'#131d3277');
  }
  if(k===1||k===4){
    // Rooftop pool with underwater lights.
    box(c,28,30,122,203,'#797d86',10);
    box(c,32,34,114,195,'#112439',9);
    box(c,37,39,104,185,gradient(c,37,39,141,224,'#256d88','#123355'),6);
    for(let i=0;i<116;i++){
      const x=38+rand()*83,y=46+rand()*167;
      line(c,'#83ecfb44',1,x,y,x+8,y-2,x+19,y);
    }
    for(let y=60;y<230;y+=47)glow(c,46,y,36,'#69dfeb73');
    for(let x=162;x<230;x+=35){
      box(c,x+3,166,23,52,'#172339',2);
      box(c,x,161,23,52,'#9b9288',2);
      box(c,x+2,163,19,15,'#beb6a1',1);
    }
  }else if(k===3){
    oval(c,130,130,101,101,'#1b2b3c');c.lineWidth=5;c.strokeStyle='#ceb476';c.stroke();
    for(let i=0;i<8;i++){
      const x=130+113*cos(i*TAU/8),y=130+113*sin(i*TAU/8);
      glow(c,x,y,17,'#ff5534c4');oval(c,x,y,3,3,'#ffb285');
    }
    c.fillStyle='#cec8b6';c.font='bold 114px Arial';c.fillText('H',130,168);
    return c.canvas;
  }else for(const x of [29,90]){
    const y=k%2?34:161;
    box(c,x+3,y+8,56,60,'#0d1626',3);
    box(c,x,y,53,56,'#465064',3);
    oval(c,x+26,y+27,21,21,'#142035');
    for(let j=0;j<9;j++)line(c,'#374358',4,x+26,y+27,x+26+18*sin(j*.7),y+27+18*cos(j*.7));
    oval(c,x+26,y+27,5,5,'#667281');
  }
  box(c,180,51,46,87,'#0d182a');
  box(c,174,42,46,84,'#475165');
  for(let i=0;i<9;i++)box(c,180,48+8*i,34,4,'#253044');
  // Palm crowns along the building edge.
  for(const x of (k%2?[40,125,208]:[198,58])){
    const y=k%2?35:221;
    oval(c,x+6,y+5,35,26,'#06112180');
    c.save();c.translate(x,y);
    for(let i=0;i<14;i++){
      c.rotate(2.4);c.save();c.scale(.65+rand()*.65,.75+rand()*.4);
      const leaf=rand()>.5?'#2a584d':'#183e40';
      poly(c,leaf,0,0,14,-6,26,-4,39,3,21,4,11,3);
      for(let j=7;j<34;j+=3)poly(c,leaf,j,0,j+6,-7+rand()*4,j+3,1,j+6,7);
      line(c,'#86ac773e',1.3,1,0,16,-2,32,1);
      c.restore();
    }
    c.restore();
  }
  return c.canvas;
}
function makeLot(k){
  const c=surface(608,608);
  c.scale(2,2);
  box(c,0,0,SIDE,SIDE,k===6?'#243f3d':'#313946');
  if(k===6){
    box(c,108,0,88,SIDE,'#696565');box(c,0,108,SIDE,88,'#696565');
    for(const [x,y] of [[28,114],[211,174]]){
      box(c,x,y,64,16,'#131d2b');
      for(let j=0;j<3;j++)box(c,x+2,y+j*5,60,4,'#b98152');
    }
    const rand=random(55);
    for(const x of [60,244])for(const y of [60,244]){
      oval(c,x+3,y+4,41,38,'#0d242c');
      for(let n=0;n<62;n++){
        const a=n*2.4,r=31*(1-n/62);
        oval(c,x+cos(a)*r,y+sin(a)*r,11,10,['#173b39','#315847','#46705a'][Math.floor(rand()*3)]);
      }
    }
  }else if(k===7){
    for(let i=0;i<5;i++)box(c,6+i*73,6,3,111,'#92989c');
    box(c,6,6,295,3,'#92989c');
    box(c,110,174,84,86,'#344e74',10);
    c.font='bold 68px Arial';c.fillStyle='#b9ccdf';c.fillText('P',130,240);
  }else{
    const repair=k===8,tint=repair?'#8ad6ec':'#ffb65c';
    box(c,0,0,SIDE,122,'#10192c');
    box(c,4,4,296,52,'#465369');
    for(let i=0;i<3;i++){
      box(c,13+i*97,68,85,54,'#0d1828');
      for(let j=0;j<8;j++)box(c,16+i*97,76+j*5,79,4,'#404a5a');
    }
    box(c,0,46,SIDE,30,'#192539');
    box(c,0,73,SIDE,3,tint);
    c.font='italic 900 21px Arial';c.fillStyle=tint;c.textAlign='center';
    c.fillText(repair?'GARAGE   /   РЕМОНТ':'PACIFIC   •   FUEL',152,67);
    for(const x of [44,152,260])glow(c,x,102,75,tint+'55');
    if(repair){
      box(c,91,147,122,130,'#5ed2ee23',10);
      for(const x of [91,209])for(let i=0;i<6;i++)box(c,x,147+i*22,4,15,tint);
      c.fillStyle=tint;c.font='bold 60px Arial';c.fillText('+',152,232);
    }else for(const x of [46,219]){
      box(c,x,189,39,66,'#101827',6);
      box(c,x+4,194,31,53,'#bf6442',4);
      box(c,x+6,200,27,17,'#e1e3cc',2);
      box(c,x+9,204,21,9,'#173044');
    }
  }
  return c.canvas;
}
function furniture(b){
  ctx.save();ctx.translate(b.x+SIDE/2,b.y+SIDE/2);
  for(let i=0;i<4;i++){
    ctx.rotate(Math.PI/2);
    const x=-187,y=-181;
    line(ctx,'#121926',6,x,y,x,y-46,x+14,y-46);
    line(ctx,'#9197a1',2,x,y,x,y-46,x+14,y-46);
    glow(ctx,x+13,y-46,40,'#ffbf6982');oval(ctx,x+13,y-46,7,5,'#fff5cd');
    const go=(Math.floor(clock/6)+i)%2;
    box(ctx,-195,-202,15,29,'#101823',4);
    for(let j=0;j<2;j++)oval(ctx,-187.5,-194+j*13,4,5,j===go?(j?'#77d6af':'#ff624d'):'#36404e');
    if(i===1){
      box(ctx,73,-181,19,24,'#162a32',3);box(ctx,71,-184,23,6,'#607075',2);
      box(ctx,78,-175,9,4,'#9baf9c');
    }else if(i===3){
      box(ctx,58,-183,11,22,'#bb4836',3);box(ctx,54,-178,19,6,'#f3714d',2);
      oval(ctx,63,-184,6,5,'#fa9163');
    }
  }
  ctx.restore();
}
function body(v){
  const k=v.paint+v.type;
  if(bodies.has(k))return bodies.get(k);
  const c=surface(144,240),col=v.paint,cop=v.type==='cop';
  c.scale(2.4,2.4);c.translate(30,50);
  box(c,-22,-43,44,88,'#080f1c',10);
  box(c,-21,-42,42,82,gradient(c,-21,0,21,0,'#172334',col,col,col,'#192438'),9);
  box(c,-18,-41,36,13,cop?'#162438':col,6);
  box(c,-17,27,34,12,cop?'#182537':col,3);
  box(c,-18,-21,36,48,'#0b1423',7);
  poly(c,gradient(c,0,-20,0,-6,'#465e76','#172b41'),-16,-17,-12,-20,12,-20,16,-17,13,-6,-13,-6);
  poly(c,'#52677b',-16,-17,-12,-20,2,-20,-9,-7,-13,-7);
  poly(c,'#354860',-14,17,14,17,15,24,-15,24);
  box(c,-14,-5,28,21,gradient(c,-14,0,14,0,'#566076',col,col,col,'#526074'),3);
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    box(c,17,-12,8,4,col,2);
    line(c,'#ecf2ff90',1,18,-23,18,-34,14,-38);
    line(c,'#10172288',1,11,-23,13,-33);
    box(c,9,-40,9,4,'#fff8dd',2);
    box(c,9,36,10,4,'#fc3940',1);
    box(c,15,0,5,2,'#797f88');
    c.restore();
  }
  box(c,-6,39,12,3,'#dfe5ee');
  if(cop){box(c,-16,0,32,8,'#0a1422',2);box(c,-14,1,13,6,'#fa3648');box(c,1,1,13,6,'#397afa')}
  else if(v===car){
    box(c,-21,30,42,4,'#151c2d',1);
    for(const x of [-6,2]){box(c,x,-41,4,20,'#1b2433');box(c,x,-5,4,21,'#252c3b')}
  }
  bodies.set(k,c.canvas);return c.canvas;
}
function beams(v){
  if(v.type==='park'||v===patrolCar||(v===car&&walking))return;
  ctx.save();ctx.translate(v.x,v.y);ctx.rotate(v.a+Math.PI/2);
  for(const x of [-13,13]){
    ctx.save();ctx.beginPath();
    ctx.moveTo(x-5,-38);ctx.lineTo(x+5,-38);ctx.lineTo(x+46,-188);ctx.lineTo(x-46,-188);ctx.clip();
    glow(ctx,x,-48,144,'#ffedb55f');
    ctx.restore();
    glow(ctx,x,38,v.braking?32:15,v.braking?'#ff2634cf':'#f92a4d7a');
    glow(ctx,x,-41,18,'#fff2c289');
  }
  ctx.restore();
}
function flame(x,y,blue){
  const s=17+sin(clock*50+x)*6;
  poly(ctx,blue?'#56caff':'#f56c2e',x-6,y,x+6,y,x+2,y+s*1.6);
  poly(ctx,blue?'#ff9249':'#ffda62',x-4,y,x+4,y,x-1,y+s);
  glow(ctx,x,y,14,'#ffc471ac');
}
function drawVehicle(v){
  ctx.save();ctx.translate(v.x,v.y);ctx.rotate(v.a+Math.PI/2);
  box(ctx,-25,-42,51,93,'#020a178c',12);
  ctx.drawImage(body(v),-30,-53,60,100);
  if(v.type==='cop'&&v!==patrolCar){
    const s=sin(clock*15+v.phase)>0?1:-1;
    for(const j of [-1,1]){
      const col=j===1?'#357eff':'#ff2542';
      box(ctx,j*8-7,-3,14,7,col,2);
      if(s===j){
        glow(ctx,j*8,0,26,col+'dd');box(ctx,j*8-5,-2,10,4,'#fff',1);
      }
    }
  }
  if(v===car){
    if(boosting)for(const x of [-13,13])flame(x,42,true);
    if(health<23){ctx.rotate(Math.PI);flame(4,26,false)}
  }
  ctx.restore();
}
function drawItem(o){
  const x=o.x,y=o.y;
  oval(ctx,x,y,16,9,'#06132299');
  if(o.type==='cash'){
    const f=y-14+sin(clock*3.5+x)*2.5;
    glow(ctx,x,f,28+sin(clock*4)*4,'#f4cb7066');
    box(ctx,x-14,f-8,28,21,'#142d27',3);
    box(ctx,x-13,f-7,26,15,'#acd5a5',2);
    box(ctx,x-11,f-5,22,11,'#518166');
    oval(ctx,x,f,5,5,'#daf1c2');
    box(ctx,x-3,f-7,6,19,'#ffdf95');
  }else if(o.type==='cone'){
    box(ctx,x-11,y-7,22,10,'#ed6430',2);
    poly(ctx,'#ff963d',x-8,y,x-2,y-26,x+2,y-26,x+8,y);
    box(ctx,x-5,y-14,10,5,'#f2eee0');
  }else{
    box(ctx,x-15,y-33,30,34,'#77482f');
    box(ctx,x-15,y-33,30,18,'#c07e43');
    line(ctx,'#e1a86e',3,x-12,y-31,x+12,y-18);
    line(ctx,'#e1a86e',3,x+12,y-31,x-12,y-18);
    box(ctx,x-14,y-13,28,3,'#b97947');
    box(ctx,x-14,y-4,28,3,'#b97947');
  }
}
function human(p,hero,phase,back){
  const skin=p.skin||'#cc885e', shirt=p.shirt||'#e4e6ed';
  const c=ctx;c.lineCap='round';c.lineJoin='round';
  for(const s of [-1,1]){
    const stride=s*phase;
    const knee=6*s+10*stride,ankle=s*6+14*stride,heel=-4-10*Math.max(0,-stride);
    line(c,'#101b2c',9,s*5,-32,knee,-18,ankle,heel);
    line(c,'#eee4d6',5,ankle-2,heel,ankle+4,heel);
  }
  poly(c,shirt,-13,-55,13,-55,10,-29,-10,-29);
  if(hero){
    box(c,-10,-51,20,19,'#253144',3);
    box(c,-8,-46,16,3,'#fabc49');
    box(c,-11,-33,22,5,'#0f1825');
  }
  for(const s of [-1,1]){
    const arm=-s*phase;
    line(c,skin,6,s*12,-51,s*16+arm*6,-40,s*16+arm*11,-29-12*Math.abs(arm));
    line(c,shirt,9,s*11,-51,s*14+arm*3,-45);
  }
  oval(c,0,-61,9,10,skin);
  oval(c,0,back?-63:-68,10,back?10:5,'#201e29');
  if(hero)box(c,-10,-70,21,4,'#e6a439',2);
  if(!back)line(c,'#161c2b',3,-6,-62,6,-62);
}
function drawPerson(p){
  const hero=p===person,amp=Math.min(1,speed(p)/(hero?108:30))||0;
  const phase=sin(p.step)*amp,bob=Math.abs(phase);
  const size=hero?1:.73;
  oval(ctx,p.x,p.y,(22-bob*4)*size,9*size,'#03091370');
  ctx.save();ctx.translate(p.x,p.y-bob*6*size);
  ctx.scale((hero?p.flip:p.vx<0?-1:1)*size,size/SY);
  ctx.rotate(Math.min(.175,Math.abs(p.vx||0)*.0015)+phase*.035);
  ctx.scale(1-bob*.033,1+(bob-.5*amp)*.068);
  const img=hero&&sprites[p.face];
  if(img&&!data.fighter){
    const w=img.width/img.height*72;
    ctx.drawImage(img,-w/2,-72,w,72);
  }else human(p,hero,phase,hero?p.face:p.vy<0);
  ctx.restore();
}
const radar=$('radar').getContext('2d');
let mapTime=-1;
function drawMap(){
  const c=radar,z=.085;
  c.setTransform(1,0,0,1,0,0);
  box(c,0,0,240,240,'#0c1726');
  c.translate(120,120);c.scale(z,z);c.translate(-active.x,-active.y);
  for(let i=0;i<=N;i++){
    const u=i*STEP-EDGE/2;
    box(c,u-134,-EDGE/2-134,268,EDGE+268,'#34445a');
    box(c,-EDGE/2-134,u-134,EDGE+268,268,'#34445a');
  }
  for(const p of police){
    oval(c,p.x,p.y,650,650,'#ff565626');c.strokeStyle='#ff6969a3';c.lineWidth=12;c.stroke();
    oval(c,p.x,p.y,65,65,sin(clock*12)>0?'#ff5362':'#4a91ff');
  }
  for(const b of items)if(b.type==='cash'&&!(b.until>clock))oval(c,b.x,b.y,36,36,'#9bdb95');
  const bay=repairs.reduce((a,b)=>distance(active,a)<distance(active,b)?a:b);
  const r=Math.min(1,1210/Math.max(1,distance(active,bay)));
  const x=mix(active.x,bay.x,r),y=mix(active.y,bay.y,r);
  if(patrolCar)oval(c,patrolCar.x,patrolCar.y,54,54,'#63b2ff');
  box(c,x-85,y-85,170,170,'#1b789a',22);
  box(c,x-57,y-18,114,36,'white');box(c,x-18,y-57,36,114,'white');
  if(walking)box(c,car.x-45,car.y-45,90,90,'#fff');
  c.translate(active.x,active.y);c.rotate(walking?Math.atan2(person.vy,person.vx):car.a);
  poly(c,'#ffce46',132,0,-89,-80,-55,0,-89,80);
  c.lineWidth=14;c.strokeStyle='#121722';c.stroke();
}
function draw(){
  const zoom=zoomFactor();
  const rx=W/zoom/2,ry=H/zoom/2/SY;
  const near=(o,m)=>Math.abs(o.x-cam.x)<rx+m&&Math.abs(o.y-cam.y)<ry+m;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  box(ctx,0,0,W,H,'#0e2032');
  ctx.translate(W/2+(Math.random()-.5)*shake,H/2+(Math.random()-.5)*shake);
  ctx.scale(zoom,zoom*SY);ctx.translate(-cam.x,-cam.y);
  for(let i=-N/2;i<=N/2;i++)for(let j=-N/2;j<=N/2;j++){
    const x=i*STEP,y=j*STEP;
    if(Math.abs(x-cam.x)>rx+361||Math.abs(y-cam.y)>ry+361)continue;
    ctx.drawImage(street,x-360,y-360,720.5,720.5);
  }
  const edge=EDGE/2+156;
  for(const a of [-1,1]){
    const start=a<0?-edge-240:edge;
    box(ctx,start,-edge-240,240,EDGE+800,'#102437');
    box(ctx,-edge-240,start,EDGE+800,240,'#102437');
    box(ctx,a*edge,-edge,4,2*edge,'#adb5b8');box(ctx,-edge,a*edge,2*edge,4,'#adb5b8');
  }
  const visible=blocks.filter(b=>near(b,400)),autos=vehicles().filter(v=>near(v,220));
  for(const b of visible){
    if(b.k>=6)ctx.drawImage(roofs[b.k],b.x,b.y,SIDE,SIDE);
    for(const s of b.solids)box(ctx,s.x+12,s.y+19,s.w,s.h,'#040c1b65',6);
  }
  for(const t of tracks)if(near(t,30)){
    ctx.globalAlpha=Math.min(.65,5-clock+t.time);line(ctx,'#0c101c',6,t.x,t.y,t.X,t.Y);
  }
  ctx.globalAlpha=1;
  for(const v of autos)beams(v);
  // Repaint opaque geometry after headlights, including trees and gas pumps.
  for(const b of visible){
    if(b.k<6)ctx.drawImage(roofs[b.k],b.x,b.y,SIDE,SIDE);
    else for(const s of b.solids)ctx.drawImage(roofs[b.k],2*(s.x-b.x),2*(s.y-b.y),2*s.w,2*s.h,s.x,s.y,s.w,s.h);
    furniture(b);
  }
  for(const o of items)if(!(o.until>clock)&&near(o,80))drawItem(o);
  const actors=people.filter(p=>near(p,95)).concat(autos);
  if(walking)actors.push(person);
  actors.sort((a,b)=>a.y-b.y);
  for(const a of actors)if(a.type)drawVehicle(a);else drawPerson(a);
  for(const p of particles){
    const mist=p.kind==='smoke'||p.kind==='dust';
    ctx.globalAlpha=clamp(p.life*(mist?.53:3),0,1);
    if(mist)oval(ctx,p.x,p.y,21-p.life*22,16-p.life*18,p.color);
    else if(p.kind==='spark')line(ctx,p.color,2,p.x,p.y,p.x+p.vx*.052,p.y+p.vy*.052);
    else box(ctx,p.x,p.y,5,6,p.color);
  }
  ctx.globalAlpha=1;
  if(walking){
    const target=nearestCar();
    $('switch').disabled=!target;
    if(target){
      const x=target.x,y=target.y-61+sin(clock*5)*3;
      poly(ctx,'#ffcf51',x,y,x-9,y-12,x+9,y-12);
    }
  }
  if(mapTime>clock||clock-mapTime>.066){mapTime=clock;drawMap()}
  $('nitro').firstElementChild.style.width=boost*.66+'%';
  $('sprint').firstElementChild.style.width=stamina*.66+'%';
  $('sprint').classList.toggle('tired',tired);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(boosting){
    for(const side of [-1,1]){
      const x=side<0?0:W;
      box(ctx,x,0,-side*W*.12,H,gradient(ctx,x,0,x-side*W*.12,0,'#83cdff26','#83cdff00'));
    }
  }
  if(hurt>.57)box(ctx,0,0,W,H,'#ef34421a');
  $('profile').style.transform='translateX('+(hurt>0?sin(clock*63)*hurt*4:0)+'px)';
  $('life').firstChild.style.width=health+'%';
  $('life').firstChild.style.background=health<30?'#ff5667':'#5ce9a8';
  const value=Math.round(speed(car)*.4);
  if($('speed').firstChild.textContent!==String(value))$('speed').firstChild.textContent=value;
  const score=dollars(data.cash)+' · '+Math.floor(run)+' м';
  if($('score').textContent!==score)$('score').textContent=score;
}

const keys=new Set(), fingers=new Map(), stick={x:0,y:0};
function pressed(action,...codes){
  return codes.some(k=>keys.has(k))||[...fingers.values()].includes(action);
}
function joystick(x,y){
  stick.x=x;stick.y=y;
  const r=$('stick').clientWidth*.28;
  $('stick').firstChild.style.transform='translate('+x*r+'px,'+y*r+'px)';
}
function clearInput(){
  keys.clear();fingers.clear();joystick(0,0);
  document.querySelectorAll('.down').forEach(b=>b.classList.remove('down'));
}
function drag(e){
  if(fingers.get(e.pointerId)!=='stick')return;
  const b=$('stick').getBoundingClientRect();
  const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
  const d=Math.max(b.width*.32,hypot(x,y));
  joystick(x/d,y/d);
}
function release(e){
  const action=fingers.get(e.pointerId);
  if(!action)return;
  fingers.delete(e.pointerId);
  if(action==='stick')joystick(0,0);
  else if(!pressed(action))$(action).classList.remove('down');
}
for(const el of [$('stick'),...document.querySelectorAll('[data-action]')]){
  el.onpointerdown=e=>{
    if(mode!=='play'||e.button!==0||el.id==='stick'&&pressed('stick'))return;
    e.preventDefault();el.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,el.id);
    if(el.id==='stick')drag(e);
    else el.classList.add('down');
  };
  el.onpointermove=drag;
  el.onpointerup=el.onlostpointercapture=el.onpointercancel=release;
}
window.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&!e.repeat){
    if(mode==='play')pause();
    else if(mode==='pause'||mode==='help')resume();
    else if(mode==='garage')menu();
    return;
  }
  if(mode!=='play')return;
  if(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Space','KeyE','ShiftLeft','ShiftRight','KeyN'].includes(e.code)){
    e.preventDefault();keys.add(e.code);
    if(e.code==='KeyE'&&!e.repeat)swap();
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{clearInput();if(mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&mode==='play')pause();
});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
$('switch').onclick=swap;
let audio,volume,osc,rush,rushGain;
function soundIcon(){
  $('sound').firstChild.firstChild.setAttribute('href',data.sound?'#speaker':'#mute');
  $('sound').setAttribute('aria-pressed',String(data.sound));
}
function audioStart(){
  if(!data.sound)return;
  try{
    if(!audio){
      audio=new (window.AudioContext||window.webkitAudioContext)();
      volume=audio.createGain();volume.gain.value=0;volume.connect(audio.destination);
      osc=audio.createOscillator();osc.type='triangle';osc.connect(volume);osc.start();
      rushGain=audio.createGain();rushGain.gain.value=0;rushGain.connect(audio.destination);
      rush=audio.createOscillator();rush.type='triangle';rush.connect(rushGain);rush.start();
    }
    audio.resume().catch(()=>{});
  }catch{data.sound=false;soundIcon()}
}
function siren(){
  if(!volume)return;
  const turbo=data.sound&&mode==='play'&&boosting;
  rushGain.gain.setTargetAtTime(turbo?.115:0,audio.currentTime,.055);
  if(turbo)rush.frequency.setTargetAtTime(92+speed(car)*.85,audio.currentTime,.14);
  const on=data.sound&&mode==='play'&&stars>0;
  let gain=0;
  if(on){
    const d=Math.min(...police.map(p=>distance(p,active)));
    gain=.083*clamp(1-d/1150,.12,1);
    osc.frequency.setTargetAtTime(770+245*sin(clock*(5+stars*.6)),audio.currentTime,.018);
  }
  volume.gain.setTargetAtTime(gain,audio.currentTime,.05);
}
$('sound').onclick=()=>{data.sound=!data.sound;audioStart();soundIcon();siren();save()};
let lastTime=0;
function screen(next){
  mode=next;clearInput();
  const lobby=mode==='menu'||mode==='garage';
  $('home').hidden=mode!=='menu';
  $('lobby').hidden=!lobby;
  $('workshop').hidden=$('back').hidden=mode!=='garage';
  $('game').hidden=lobby;
  document.body.classList.toggle('driving',!lobby);
  $('overlay').hidden=true;
  $('more').firstChild.firstChild.setAttribute('href',lobby?'#help':'#pause');
  $('more').setAttribute('aria-label',lobby?'Как играть':'Пауза');
  lastTime=performance.now();
  siren();
}
function menu(){screen('menu');stats()}
function start(){
  model=cars[data.selected];
  car=active=vehicle(52,352,-Math.PI/2,model.paint,'user');
  car.mine=true;car.model=model;
  cam={x:car.x,y:car.y,zoom:1};
  walking=false;person=null;clock=stars=unseen=run=shake=hurt=msgTime=0;
  health=boost=stamina=100;crashes=[];mapTime=-1;
  tired=boosting=skidding=repairInside=false;
  $('notice').textContent='';
  if(!street){street=makeStreet();for(let i=0;i<10;i++)roofs.push(i<6?makeRoof(i):makeLot(i))}
  city();audioStart();screen('play');showStars();controls();draw();
}
function settings(){
  $('look').textContent=data.fighter?'Анимированный боец':'Моё фото (PNG)';
  $('steering').textContent=data.arrows?'Руль · Стрелки':'Руль · Джойстик';
}
$('look').onclick=()=>{data.fighter=!data.fighter;settings();save()};
$('steering').onclick=()=>{data.arrows=!data.arrows;settings();save();if(car)controls()};
let previous;
function dialog(next,title,text,button){
  $('settings').hidden=next==='over';settings();
  previous=mode;mode=next;clearInput();siren();
  $('heading').textContent=title;
  $('details').textContent=text;
  $('resume').firstChild.textContent=button;
  $('finish').hidden=mode==='help';
  $('overlay').hidden=false;
}
function pause(){
  dialog('pause','Пауза','Заезд  ·  '+Math.floor(run)+' м\nНа счету  ·  '+dollars(data.cash),'Продолжить');
  record();
}
function record(){
  data.record=Math.max(data.record,Math.floor(run));save();
}
function endRun(){
  record();
  dialog('over','Заезд окончен','Дистанция  ·  '+Math.floor(run)+' м\nРекорд  ·  '+data.record+' м     /     Баланс  ·  '+dollars(data.cash),'Ещё раз');
}
function resume(){
  if(mode==='over')start();
  else if(mode==='help'||mode==='pause'){screen(previous);audioStart()}
}
$('start').onclick=start;
$('back').onclick=menu;
$('shop').onclick=()=>{selected=data.selected;screen('garage');garage()};
$('resume').onclick=resume;
$('finish').onclick=menu;
$('more').onclick=()=>{
  if(mode==='play')return pause();
  dialog('help','Как играть',
    'Пачки купюр дают $50. Синий крест на карте — ремонт.\nЗа таран полиции, серию ДТП или угон на глазах патруля дают звёзды. Уйдите из красной зоны на 8 секунд.\nПК · WASD / стрелки, E — сесть или выйти, пробел — дрифт, Shift — бег или нитро.','Понятно');
};
function resize(){
  W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,2.5);
  ctx.canvas.width=Math.round(W*dpr);ctx.canvas.height=Math.round(H*dpr);
  skyline();clearInput();
  if(W<=H&&mode==='play')pause();
  if(cam)draw();
}
window.addEventListener('resize',resize);
window.addEventListener('pagehide',()=>{if(mode==='play')record()});
function frame(now){
  if(mode==='play'){
    const dt=clamp((now-lastTime)/1000,0,.05);
    const steps=Math.ceil(dt*120);
    for(let i=0;i<steps&&mode==='play';i++)tick(dt/steps);
    draw();siren();
  }
  lastTime=now;requestAnimationFrame(frame);
}
resize();menu();soundIcon();requestAnimationFrame(frame);
})();
