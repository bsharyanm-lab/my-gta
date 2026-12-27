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
  {name:'Vega GT',paint:'#fcb632',price:0,v:420,grip:1,armor:1},
  {name:'Falcon RS',paint:'#61c1dc',price:450,v:470,grip:1.16,armor:1},
  {name:'Titan V8',paint:'#97b487',price:850,v:450,grip:1.06,armor:1.65},
  {name:'Raven X',paint:'#ee5556',price:1400,v:535,grip:1.22,armor:1.24}
];
const upgrades=['Скорость','Дрифт','Прочность','Бег'];
const key='nightdrive.v1';
const data={cash:0,record:0,levels:[0,0,0,0],owned:[true,false,false,false],selected:0,sound:false};
try{
  const raw=JSON.parse(localStorage.getItem(key));
  if(raw){
    for(const k of ['cash','record'])if(Number.isSafeInteger(raw[k])&&raw[k]>=0)data[k]=raw[k];
    data.levels=data.levels.map((_,i)=>clamp(raw.levels?.[i]|0,0,5));
    data.owned=data.owned.map((v,i)=>v||raw.owned?.[i]===true);
    if(data.owned[raw.selected|0])data.selected=raw.selected|0;
    data.sound=raw.sound===true;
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
const STEP=600, N=8, EDGE=STEP*N, INSET=170, SY=.76;
const paints=['#71aab8','#c5c6cf','#9e4b54','#718095','#68558a','#476857'];
let car,person,active,walking,cam,health,heat,quiet,stars,run,shake,hurt,msgTime,model;
let parked,traffic,police,items,particles,tracks,blocks;
const topSpeed=m=>m.v+data.levels[0]*26;
const speed=a=>hypot(a.vx,a.vy);
function vehicle(x,y,a,paint,type) {
  return {x,y,a,paint,type,vx:0,vy:0,turn:0,phase:0};
}
function city(){
  const rand=random(72);
  blocks=[];parked=[];traffic=[];items=[];police=[];particles=[];tracks=[];
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
    const x=(i-N/2)*STEP,y=(j-N/2)*STEP;
    if(i<N&&j<N)blocks.push({x:x+INSET,y:y+INSET,k:(i*5+j*7)%6});
    const p=paints[Math.floor(rand()*paints.length)];
    if(j<N){
      parked.push(vehicle(x+(rand()<.5?97:-97),y+350,-Math.PI/2,p,'park'));
      items.push({x:x+40,y:y+142,type:'cash'},{x:x-91,y:y+199,type:'box'},{x:x-89,y:y+246,type:'cone'});
    }
    if(i<N){
      parked.push(vehicle(x+210,y-99,0,p,'park'));
      items.push({x:x+350,y:y+40,type:'cash'},{x:x+270,y:y-92,type:'cone'},
        {x:x+300,y:y-92,type:'cone'},{x:x+434,y:y+104,type:'box'});
    }
  }
  for(let i=-N/2;i<=N/2;i++)for(const dir of [-1,1])for(const vertical of [true,false]){
    for(let n=0;n<3;n++){
      const off=STEP*i+(vertical?-1:1)*dir*40;
      const along=-EDGE/2+STEP*(n*3+rand());
      const t=vehicle(vertical?off:along,vertical?along:off,Math.atan2(vertical?dir:0,vertical?0:dir),paints[Math.floor(rand()*6)],'auto');
      t.cruise=102+rand()*62;
      t.vertical=vertical;t.dir=dir;
      if(distance(t,car)>460&&!traffic.some(b=>distance(t,b)<105))traffic.push(t);
    }
  }
}
function wallContact(x,y,r,resolve){
  const limit=EDGE/2+125-r;
  if(Math.abs(x)>limit)resolve(-Math.sign(x),0,Math.abs(x)-limit);
  if(Math.abs(y)>limit)resolve(0,-Math.sign(y),Math.abs(y)-limit);
  const u=Math.floor(x/STEP)*STEP,v=Math.floor(y/STEP)*STEP;
  if(u>=EDGE/2||u< -EDGE/2||v>=EDGE/2||v< -EDGE/2)return;
  const dx=x-clamp(x,u+INSET,u+STEP-INSET),dy=y-clamp(y,v+INSET,v+STEP-INSET);
  const d=hypot(dx,dy);
  if(d>=r)return;
  if(d)resolve(dx/d,dy/d,r-d);
  else {
    const a=x-u-STEP/2,b=y-v-STEP/2;
    if(Math.abs(a)>Math.abs(b))resolve(Math.sign(a),0,STEP/2-INSET-Math.abs(a)+r);
    else resolve(0,Math.sign(b)||1,STEP/2-INSET-Math.abs(b)+r);
  }
}
const offsets=[0,-22,22];
function discContact(x,y,r,b,resolve) {
  if(Math.abs(x-b.x)>70||Math.abs(y-b.y)>70)return;
  // Closest point on the centerline of the other vehicle's capsule.
  const u=cos(b.a),v=sin(b.a);
  const z=clamp((x-b.x)*u+(y-b.y)*v,-22,22);
  const dx=x-b.x-u*z,dy=y-b.y-v*z,d=hypot(dx,dy);
  if(d<r+21)resolve(d?dx/d:-v,d?dy/d:u,r+21-d,b);
}
function move(a,dt,obstacles) {
  a.x+=a.vx*dt;a.y+=a.vy*dt;
  const foot=a===person,r=foot?12:21;
  let impact=0,other;
  function push(nx,ny,depth,b){
    a.x+=nx*(depth+.01);a.y+=ny*(depth+.01);
    const into=a.vx*nx+a.vy*ny;
    const hit=((b?.vx||0)*nx+(b?.vy||0)*ny)-into;
    if(hit>impact){impact=hit;other=b}
    if(into<0){a.vx-=nx*into*1.17;a.vy-=ny*into*1.17}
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
  if(a===active&&impact>(foot?110:93)&&(!foot||other?.type==='cop'||other?.type==='auto')){
    damage(6+impact*.035);
    if(other&&other.type!=='cop'&&quiet>.65)crime(.82);
  }
}
function safeExit(){
  const vehicles=[car,...parked,...traffic,...police].filter(v=>distance(v,car)<180);
  for(const radius of [49,73,98]){
    for(let i=0;i<16;i++){
      const a=car.a+Math.PI/2+Math.ceil(i/2)*(i%2?-1:1)*TAU/16;
      const x=car.x+cos(a)*radius,y=car.y+sin(a)*radius;
      let free=true;
      const reject=()=>{free=false};
      wallContact(x,y,16,reject);
      for(const b of vehicles)discContact(x,y,17,b,reject);
      if(free)return {x,y,vx:0,vy:0,face:0,flip:1,step:0};
    }
  }
}
function swap(){
  if(mode!=='play')return;
  if(walking){
    if(distance(person,car)>110)return notice('Подойдите к машине');
    active=car;
  }else{
    const spot=safeExit();
    if(!spot)return notice('Нет места для выхода');
    car.vx=car.vy=car.turn=0;
    active=person=spot;
  }
  walking=!walking;
  clearInput();
  $('game').classList.toggle('walking',walking);
  $('switch').firstChild.firstChild.setAttribute('href',walking?'#car':'#foot');
  $('switch').lastChild.textContent=walking?'Сесть':'Выйти';
}
function crime(n){
  heat=Math.min(5,heat+n);quiet=0;
}
function damage(n){
  if(hurt>0)return;
  hurt=.85;shake=10;
  health=Math.max(0,health-n/((walking?1:model.armor)*(1+data.levels[2]*.16)));
}
function notice(text){$('notice').textContent=text;msgTime=1.5}
function drop(x,y,color,smoke=false){
  const v=smoke?32:180,r=Math.random;
  particles.push({x,y,vx:(r()-.5)*v,vy:(r()-.65)*v,life:smoke?.7:.45,color,smoke});
}
function drive(dt,steer){
  const gas=pressed('gas','KeyW','ArrowUp'),brake=pressed('brake','KeyS','ArrowDown'),hand=pressed('hand','Space');
  const v=speed(car), drift=hand&&v>68;
  const skill=data.levels[1]*.08+model.grip;
  const forward=car.vx*cos(car.a)+car.vy*sin(car.a);
  car.turn=mix(car.turn,steer,ease(10,dt));
  const rate=drift?2.85+.38*skill:2.55-.9*clamp(v/520,0,1);
  car.a+=car.turn*rate*dt*clamp(v/66,0,1)*(forward< -8?-1:1);
  const x=cos(car.a),y=sin(car.a);
  let long=x*car.vx+y*car.vy, side=x*car.vy-y*car.vx;
  // Rotate velocity into the new body frame. Handbrake preserves lateral momentum.
  side*=Math.exp(-dt*(drift?1.35/skill:7.7*skill));
  if(brake)long-=dt*(long>0?440:161);
  else if(gas)long+=dt*(long<0?370:248+data.levels[0]*12);
  else long=Math.sign(long)*Math.max(0,Math.abs(long)-dt*42);
  long=clamp(long*Math.exp(-dt*(hand?1.14:.22)),-138,topSpeed(model));
  car.vx=long*x-side*y;car.vy=long*y+side*x;
  car.braking=brake||hand;
  if((drift||Math.abs(side)>83||brake&&v>135)&&clock-car.mark>.026){
    car.mark=clock;
    for(const s of [-15,15]){
      const px=car.x-x*25-y*s,py=car.y-y*25+x*s;
      tracks.push({x:px,y:py,X:px-car.vx*.052,Y:py-car.vy*.052,time:clock});
      drop(px,py,'#d4d8e1',true);
    }
  }
}
function walk(dt,x,y){
  const k=(164+data.levels[3]*18)/Math.max(1,hypot(x,y));
  person.vx=mix(person.vx,x*k,ease(18,dt));person.vy=mix(person.vy,y*k,ease(18,dt));
  if(x||y){
    person.face=y<-.2?1:0;person.flip=x<0?-1:1;
    person.step+=dt*speed(person)*.102;
  }
}
// Give the vehicle closer to the crossing priority. Recheck gaps at 15 Hz.
function trafficLimit(t){
  const u=t.vertical?'y':'x',v=t.vertical?'x':'y';
  let limit=t.cruise;
  const ahead=(car[u]-t[u])*t.dir;
  if(Math.abs(car[v]-t[v])<44&&ahead>0)limit=Math.min(limit,Math.max(0,(ahead-88)*4));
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
function patrol(dt){
  let nearest=Infinity;
  for(const p of police)nearest=Math.min(nearest,distance(active,p));
  quiet+=dt;
  if(quiet>6&&nearest>380)heat=Math.max(0,heat-dt*.42);
  else if(quiet>14&&nearest<220)crime(.55);
  const level=Math.ceil(heat);
  if(stars!==level){
    stars=level;
    $('stars').innerHTML='<span>'+'★'.repeat(stars)+'</span>'+'★'.repeat(5-stars);
    $('profile').classList.toggle('wanted',stars>0);
    if(!stars&&clock>1)notice('Погоня окончена');
  }
  police=police.filter(p=>distance(p,active)<1500).slice(0,stars);
  if(police.length<stars){
    const snap=v=>Math.round(v/STEP)*STEP;
    const x=snap(active.x),y=snap(active.y);
    const spots=[[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
    for(const [i,j] of spots){
      const p=vehicle(x+i*STEP,y+j*STEP,0,'#e6e9ed','cop');
      if(Math.abs(p.x)>EDGE/2||Math.abs(p.y)>EDGE/2||distance(p,active)<370||police.some(b=>distance(b,p)<140))continue;
      p.phase=police.length*2.7;police.push(p);break;
    }
  }
  for(const p of police){
    const dist=distance(p,active);
    let tx=active.x,ty=active.y;
    // Use street junctions as waypoints until the target is in clear view.
    let clear=true;
    for(let i=45;i<dist;i+=40)wallContact(mix(p.x,tx,i/dist),mix(p.y,ty,i/dist),45,()=>{clear=false});
    if(!clear){
      let best=Infinity;
      for(let x=-EDGE/2;x<=EDGE/2;x+=STEP)for(let y=-EDGE/2;y<=EDGE/2;y+=STEP){
        const d=hypot(x-p.x,y-p.y);
        if(d>720||d<65)continue;
        let open=true;
        for(let i=30;i<d;i+=52)wallContact(mix(p.x,x,i/d),mix(p.y,y,i/d),42,()=>{open=false});
        const cost=d+1.24*hypot(x-active.x,y-active.y);
        if(open&&cost<best){best=cost;tx=x;ty=y}
      }
    }
    const a=Math.atan2(ty-p.y,tx-p.x),v=walking?135+stars*8:274+stars*33;
    p.vx=mix(p.vx,v*cos(a),ease(4.5,dt));p.vy=mix(p.vy,v*sin(a),ease(4.5,dt));
    p.a=Math.atan2(p.vy,p.vx);
    const obstacles=parked.filter(b=>Math.abs(p.x-b.x)<110&&Math.abs(p.y-b.y)<110);
    move(p,dt,obstacles.concat(police));
    if(dist<(walking?46:72))damage(10+stars*2);
  }
}
function tick(dt){
  clock+=dt;hurt-=dt;shake*=Math.exp(-9*dt);
  if(msgTime>0&&(msgTime-=dt)<=0)$('notice').textContent='';
  const steer=clamp(stick.x+Number(pressed('right','KeyD','ArrowRight'))-Number(pressed('left','KeyA','ArrowLeft')),-1,1);
  if(walking)walk(dt,steer,stick.y+Number(pressed('down','KeyS','ArrowDown'))-Number(pressed('up','KeyW','ArrowUp')));
  else drive(dt,steer);
  updateTraffic(dt);patrol(dt);
  const oldX=active.x,oldY=active.y;
  const nearby=[...parked,...traffic,...police,car].filter(b=>distance(active,b)<120);
  move(active,dt,nearby);
  run+=hypot(oldX-active.x,oldY-active.y)/9;
  for(const obj of items){
    if(obj.until>clock||distance(obj,active)>(walking?27:49))continue;
    if(obj.type==='cash'){
      data.cash+=50;save();crime(.58);notice('+$50');obj.until=24+clock;
      for(let i=0;i<8;i++)drop(obj.x,obj.y,'#62f7ae');
    }else if(!walking&&speed(car)>45){
      obj.until=clock+40;crime(.37);shake=4;
      for(let i=0;i<12;i++)drop(obj.x,obj.y,obj.type==='box'?'#d59051':'#ff793d');
    }
  }
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
  particles=particles.filter(p=>p.life>0);
  while(tracks.length&&clock-tracks[0].time>5)tracks.shift();
  const follow=ease(9,dt);
  cam.x=mix(cam.x,active.x+active.vx*.27,follow);
  cam.y=mix(cam.y,active.y+active.vy*.27-(walking?30:0),follow);
  cam.zoom=mix(cam.zoom,walking?1.22:1-speed(car)*.00039,ease(3.2,dt));
  if(health<=0)endRun();
}

// Cache the static street, facades and car bodies. Lights and particles stay dynamic.
let street;
const roofs=[],bodies=new Map();
function makeStreet(){
  const c=surface(900,900),rand=random(7);
  c.scale(1.5,1.5);c.translate(300,300);
  box(c,-300,-300,600,600,'#293140');
  for(const a of [-1,1])for(const b of [-1,1]){
    c.save();c.scale(a,b);
    box(c,124,124,210,210,'#111a28',24);
    box(c,127,127,210,210,'#717988',23);
    box(c,130,130,210,210,'#434d5d',21);
    for(let i=170;i<300;i+=42){
      line(c,'#222e42',1,131,i,300,i);
      line(c,'#222e42',1,i,131,i,300);
    }
    box(c,164,164,160,160,'#152033',5);
    c.restore();
  }
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2);
    box(c,-4,-300,2,169,'#c79c54');
    box(c,2,-300,2,169,'#c79c54');
    for(let j=0;j<4;j++)box(c,72,-300+j*45,2,23,'#c6c7bc99');
    box(c,117,-300,2,160,'#bfcad580');
    for(let j=-102;j<110;j+=18)box(c,j,-129,10,27,'#cbd1d293',1);
    box(c,-111,-142,103,4,'#cbd1d293');
    poly(c,'#c3cdd178',-41,-161,-52,-179,-44,-176,-44,-203,-38,-203,-38,-176,-30,-179);
    box(c,-116,-214,12,24,'#171f30');
    for(let j=0;j<5;j++)box(c,-115,-212+4*j,10,1,'#647184');
    for(const x of [-47,-29]){
      box(c,x,-300,13,600,gradient(c,x,0,x+13,0,'#11162200','#11162240','#11162200'));
    }
    glow(c,112,-164,134,'#ffc47150');
    glow(c,-120,-274,118,'#80a5fe27');
    glow(c,-120,326,118,'#80a5fe27');
  }
  for(let i=0;i<32000;i++)box(c,rand()*600-300,rand()*600-300,rand()*3,.95,rand()>.5?'#b4ceff11':'#00061820');
  return c.canvas;
}
function makeRoof(k){
  const c=surface(480,600),rand=random(96+k);
  c.scale(1.5,1.5);c.translate(30,120);
  const h=65+k%3*17;
  const tint=['#ecc37a','#8fd6d5','#ff9477','#84a4d5','#f7ba86','#95d2c5'][k];
  box(c,-4,-h,270,265+h,'#0c1323',6);
  box(c,0,254-h,260,h+6,gradient(c,0,260-h,0,260,'#283044','#141e30'));
  for(let row=0;row<Math.floor(h/28);row++){
    for(let i=7;i<254;i+=21){
      const y=266-h+26*row;
      box(c,i,y,16,16,'#080e1a');
      if(rand()<.74){
        box(c,i+1,y+1,14,13,gradient(c,i,y,i,y+15,tint,tint+'70'));
        box(c,i+7,y,1,16,'#192034');
        glow(c,i+8,y+7,27,tint+'38');
      }
    }
  }
  box(c,77,230,106,30,'#0b1321');
  box(c,68,215,124,26,tint,3);
  box(c,70,217,120,22,'#1d283c');
  c.font='900 14px sans-serif';c.textAlign='center';c.fillStyle=tint;
  c.fillText(['M O T E L','O A S I S','D I N E R','S T A R','C L U B','M A R T'][k],130,233);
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
    const y=k%2?17:240;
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
function drawVehicle(v){
  ctx.save();ctx.translate(v.x,v.y);ctx.rotate(v.a+Math.PI/2);
  if(v.type!=='park'&&(v!==car||!walking)){
    for(const x of [-13,13]){
      poly(ctx,gradient(ctx,0,-39,0,-197,'#fff3c862','#ffeab700'),x-4,-38,x+4,-38,x+54,-197,x-54,-197);
      glow(ctx,x,38,v.braking?39:19,v.braking?'#ff2634cf':'#f92a4d7a');
      glow(ctx,x,-41,24,'#fff2c289');
    }
  }
  box(ctx,-25,-42,51,93,'#020a178c',12);
  ctx.drawImage(body(v),-30,-53,60,100);
  if(v.type==='cop'){
    const s=sin(clock*18+v.phase)>0?1:-1;
    glow(ctx,s*10,1,83,s===1?'#3565ffdc':'#fe2649e6');oval(ctx,s*10,1,6,3,'white');
  }
  ctx.restore();
}
function drawItem(o){
  const x=o.x,y=o.y;
  oval(ctx,x,y,16,9,'#06132299');
  if(o.type==='cash'){
    const f=y-18+sin(clock*3.5+x)*4;
    glow(ctx,x,f,48,'#4ef6a376');oval(ctx,x,f,16,20,'#102d2b');
    ctx.strokeStyle='#81fbb2';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle='#98ffc0';ctx.font='bold 27px Arial';ctx.textAlign='center';ctx.fillText('$',x,f+9);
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
function drawPerson(){
  const {x,y,flip,face,step}=person,amp=Math.min(1,speed(person)/100);
  oval(ctx,x,y,21,11,'#08101d55');oval(ctx,x,y,16,7,'#06091288');
  ctx.save();ctx.translate(x,y-Math.abs(sin(step))*4*amp);
  ctx.scale(flip,1/SY);ctx.rotate(sin(step)*amp*.055);
  const img=sprites[face];
  if(img){
    const w=img.width/img.height*72;
    ctx.drawImage(img,-w/2,-72,w,72);
  }else {ctx.translate(0,-72);ctx.scale(.72,.72);figure(ctx,face)}
  ctx.restore();
}
function draw(){
  const zoom=clamp(Math.min(W/915,H/470),.5,2.4)*cam.zoom;
  const rx=W/zoom/2,ry=H/zoom/2/SY;
  const near=(o,m)=>Math.abs(o.x-cam.x)<rx+m&&Math.abs(o.y-cam.y)<ry+m;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  box(ctx,0,0,W,H,'#0e2032');
  ctx.translate(W/2+(Math.random()-.5)*shake,H/2+(Math.random()-.5)*shake);
  ctx.scale(zoom,zoom*SY);ctx.translate(-cam.x,-cam.y);
  for(let i=-N/2;i<=N/2;i++)for(let j=-N/2;j<=N/2;j++){
    const x=i*STEP,y=j*STEP;
    if(Math.abs(x-cam.x)>rx+310||Math.abs(y-cam.y)>ry+310)continue;
    ctx.drawImage(street,x-300,y-300,600.5,600.5);
  }
  for(const a of [-1,1]){
    const edge=a*(EDGE/2+125);
    box(ctx,edge-(a<0?175:0),-EDGE/2-300,175,EDGE+600,'#102437');
    box(ctx,-EDGE/2-300,edge-(a<0?175:0),EDGE+600,175,'#102437');
    box(ctx,edge,-EDGE/2-125,4,EDGE+250,'#adb5b8');
    box(ctx,-EDGE/2-125,edge,EDGE+250,4,'#adb5b8');
  }
  const visible=blocks.filter(b=>near(b,410));
  for(const b of visible)ctx.drawImage(roofs[b.k],b.x-30,b.y-120,320,400);
  for(const t of tracks)if(near(t,30)){
    ctx.globalAlpha=Math.min(.65,5-clock+t.time);line(ctx,'#0c101c',6,t.x,t.y,t.X,t.Y);
  }
  ctx.globalAlpha=1;
  for(const o of items)if(!(o.until>clock)&&near(o,80))drawItem(o);
  for(const list of [parked,traffic,police])for(const v of list)if(near(v,210))drawVehicle(v);
  drawVehicle(car);
  for(const b of visible){
    for(let i=0;i<4;i++){
      ctx.save();ctx.translate(b.x+130,b.y+130);ctx.rotate(i*Math.PI/2);
      line(ctx,'#0a1221',5,-157,-155,-157,-198);
      line(ctx,'#84909e',2,-156,-155,-156,-198);
      glow(ctx,-157,-198,73,'#ffc16b64');glow(ctx,-157,-198,19,'#ffbe5dfc');
      oval(ctx,-157,-198,5,7,'#fff3bb');
      ctx.restore();
    }
  }
  for(const p of particles){
    ctx.globalAlpha=p.life*(p.smoke?.48:2);
    if(p.smoke)oval(ctx,p.x,p.y,25-p.life*24,25-p.life*24,p.color);
    else box(ctx,p.x,p.y,6,7,p.color);
  }
  ctx.globalAlpha=1;
  if(walking){
    drawPerson();
    const d=distance(car,person);
    if(d>110){
      ctx.save();ctx.translate(person.x,person.y-35);
      ctx.rotate(Math.atan2(car.y-person.y,car.x-person.x));
      poly(ctx,'#ffc239',85,0,64,-11,69,0,64,11);ctx.restore();
    }
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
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
  if(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Space','KeyE'].includes(e.code)){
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
let audio,volume,osc;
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
    }
    audio.resume().catch(()=>{});
  }catch{data.sound=false;soundIcon()}
}
function siren(){
  if(!volume)return;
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
  $('overlay').hidden=true;
  $('more').firstChild.firstChild.setAttribute('href',lobby?'#help':'#pause');
  $('more').setAttribute('aria-label',lobby?'Как играть':'Пауза');
  lastTime=performance.now();
  siren();
}
function menu(){screen('menu');stats()}
function start(){
  model=cars[data.selected];
  car=active=vehicle(40,255,-Math.PI/2,model.paint,'user');
  car.mark=0;
  cam={x:car.x,y:car.y,zoom:1};
  walking=false;person=null;clock=heat=quiet=run=shake=hurt=msgTime=0;stars=-1;health=100;
  $('game').classList.remove('walking');
  $('switch').firstChild.firstChild.setAttribute('href','#foot');
  $('switch').lastChild.textContent='Выйти';
  $('notice').textContent='';
  if(!street){street=makeStreet();for(let i=0;i<6;i++)roofs.push(makeRoof(i))}
  city();audioStart();screen('play');patrol(0);draw();
}
let previous;
function dialog(next,title,text,button){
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
    'Собирайте деньги и уходите от полиции.\nДержитесь подальше от патрулей, чтобы снять звёзды.\n\nДжойстик — руль и бег. Тормоз — ещё и задний ход.\nДля дрифта поверните и зажмите ручник.\nПК · WASD или стрелки, пробел — ручник, E — сесть или выйти.','Понятно');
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
