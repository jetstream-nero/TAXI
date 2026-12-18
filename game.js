'use strict';
const screenCanvas=document.querySelector('canvas'), screenCtx=screenCanvas.getContext('2d');
let c=screenCtx;
const PI=Math.PI, TAU=2*PI, {sin,cos,hypot}=Math;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
let seed=71;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function at(x,y,a,fn){c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
function box(x,y,w,h,color,r=0){
  c.fillStyle=color;
  if(!r)return c.fillRect(x,y,w,h);
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function path(color,p,width=0){
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  else{c.fillStyle=color;c.fill()}
}
function label(t,x,y,size,color='white',style='bold',align='center'){
  c.font=style+' '+size+'px Arial,sans-serif';c.textAlign=align;c.fillStyle=color;c.fillText(t,x,y)
}
const ink='#0b1624',yellow='#ffce25',shade='#29203544';
const car={x:640,y:390,a:0,vx:0,vy:0,race:false,kit:0};
const roads=[[550,420],[1490,210],[2360,340],[3270,180],[4110,380],[5010,240]];
const blocks=[],objects=[],marks=[],bits=[];
for(let j=-5;j<=5;j++){
  const y=j*900+215;
  for(let i=0;i<roads.length-1;i++){
    let [x,w]=roads[i], [end,width]=roads[i+1];
    let left=x+w/2+ (i===0?255:105);
    blocks.push({x:left,y:y+90,w:end-width/2-85-left,h:490,i,j});
    for(let k=0;k<3;k++)objects.push({x:x+w/2-20-k*7,y:y+50+k*52});
    for(let k=0;k<5;k++)objects.push({x:x+w/2+25+k%2*43,y:y+325+Math.floor(k/2)*45,fruit:true});
  }
}
function palm(x,y){
  at(x,y,rand()*TAU,()=>{
    dot(0,0,22,'#ac9070');dot(0,0,18,'#715638');
    for(let i=0;i<11;i++)at(0,0,i*TAU/11,()=>{
      const len=50+rand()*39;
      c.scale(len/80,len/80);
      path('#184e38',[0,0,27,-11,52,-9,80,7,40,9,16,8]);
      for(let j=7;j<72;j+=3){
        const d=sin(j/80*PI)*17, bend=j*j/650;
        path(j%2?'#2d823e':'#398f3d',[j,bend,j+13,bend+d,j-4,bend]);
        path(j%2?'#88bc38':'#60a933',[j,bend,j+13,bend-d-4,j-4,bend]);
      }
      path('#b3ca49',[0,0,38,1,79,8],1.7)
    });
    dot(0,0,7,'#4e7727')
  })
}
const foliage=[];
function palmSprite(x,y){
  const n=Math.abs(x+y)%7;
  if(!foliage[n]){
    const image=document.createElement('canvas'),parent=c;
    image.width=image.height=200;
    c=image.getContext('2d');palm(100,100);c=parent;
    foliage[n]=image
  }
  c.drawImage(foliage[n],x-100,y-100)
}
function cafe(x,y){
  for(let k=0;k<4;k++)at(x,y,k*PI/2+.24,()=>{
    box(-10,26,23,21,shade,4);box(-12,23,22,20,'#874424',4);box(-10,24,18,14,'#dc944a',3)
  });
  dot(x+6,y+7,27,shade);dot(x,y,25,'#98482a');dot(x,y,23,'#f5ba66');
  for(let dx of [-12,11]){dot(x+dx,y,8,'#c38a53');dot(x+dx,y-1,7,'ivory');dot(x+dx,y-1,4,'#653722')}
  dot(x,y-12,5,'#438841')
}
function parasol(x,y){
  dot(x+16,y+25,48,shade);
  for(let i=0;i<12;i++)at(x,y,i*PI/6,()=>{
    path(i%2?'#fff5d5':'#e54832',[0,0,48,-13,51,0,48,13]);
    path('#702b3626',[0,0,51,0,48,13])
  });
  dot(x,y,5,'#fff1c1')
}
function roof(b){
  let {x,y,w,h,i,j}=b;
  const tile=['#ce6340','#dd8753','#b95438','#eba260'][Math.abs(i+j)%4];
  box(x+24,y+34,w+5,h,shade);
  box(x-6,y-6,w+12,h+12,'#975b3a');box(x-4,y-4,w+8,h+8,'#fff0c7');
  box(x,y,w,h,tile);
  for(let k=0;k<w;k+=9)box(x+k,y,3,h,'#732b2140');
  for(let k=0;k<h;k+=14)box(x,y+k,w,2,'#752f2144');
  path('#732c2266',[x+w,y,x+w/2,y+95,x+w/2,y+h-95,x+w,y+h]);
  path('#ffd58344',[x,y,x+w/2,y+95,x+w/2,y+h-95,x,y+h]);
  for(let d of [0,w])path('#ffb776',[x+d,y,x+w/2,y+95,x+w/2,y+h-95,x+d,y+h],6);
  for(let k of [50,h-101]){
    box(x+48,y+k+13,42,49,shade);box(x+35,y+k,42,48,'#ffe5b6');
    box(x+41,y+k+6,30,36,'#863e2f');box(x+45,y+k+10,22,28,'#4a3831')
  }
  for(let k=0;k<20;k++){
    box(x-55,y+62+k*13,50,13,k%2?'#ffedc7':'#ce3727');
    box(x-55,y+62+k*13,10,13,'#6c2d2844')
  }
  box(x-55,y+322,50,10,shade)
}
function boat(x,y){
  at(x,y,.14,()=>{
    for(let s of [1,-1]){
      c.scale(s,1);
      path('#114c7099',[0,-115,22,-90,40,-20,35,102,0,107]);
      path('#faf9e9',[0,-112,21,-83,34,-23,30,94,0,97]);
      path('#d99e63',[0,-97,16,-72,29,-20,25,87,0,89]);
      path('#fffcec',[0,-72,20,-28,21,65,0,69]);
      path('#204668',[0,-47,16,-28,18,35,11,26,10,-16,0,-24]);
      c.scale(s,1)
    }
    box(-9,-7,18,28,'#6291aa',3);box(-12,75,24,8,'#fff6dd');dot(0,-85,4,ink)
  })
}
// Cache the static street art in world-space tiles.
const tiles=new Map(), tileSize=640;
function paintTile(X,Y){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=tileSize;c=canvas.getContext('2d');c.translate(-X,-Y);
  seed=500000+X+Y*37;
  box(X,Y,640,640,'#e6cfa7');
  for(let x=X;x<X+640;x+=40)box(x,Y,1,640,'#ac87655c');
  for(let y=Y;y<Y+640;y+=40)box(X,y,640,1,'#ac87655c');
  if(X<240){
    let sea=c.createLinearGradient(-230,0,236,0);
    sea.addColorStop(0,'#006aaa');sea.addColorStop(.7,'#049ec3');sea.addColorStop(1,'#32dace');
    box(X,Y,236-X,640,sea);
    for(let k=0;k<1150;k++){
      let x=X+rand()*640,y=Y+rand()*640;
      if(x<205)path(k%4?'#b4ffff50':'#00579835',[x,y,x+7,y-2,x+rand()*28,y],1+rand()*3)
    }
    box(211,Y,30,640,'#19546577');box(227,Y,14,640,'#78624f');
    for(let y=Y;y<Y+640;y+=64){
      box(234,y,21,62,'#fff0cb');dot(243,y+31,7,'#445056');dot(241,y+29,4,'#84868a')
    }
    for(let y=Math.floor(Y/350)*350;y<Y+850;y+=350)boat(135,y+282)
  }
  const road='#505765',paint='#fff7da';
  for(let [x,w] of roads){
    box(x-w/2-10,Y,w+20,640,'#ffefd2');box(x-w/2-4,Y,w+8,640,'#887d70');
    box(x-w/2,Y,w,640,road);
    for(let s of [-1,1]){
      box(x+s*(w/2-15),Y,3,640,paint);
      box(x+s*4,Y,2,640,'#ffe49e');
      for(let l of [.12,.36])box(x+s*w*l-11,Y,22,640,'#22253615');
    }
    if(w>300)for(let y=Y;y<Y+640;y+=80)for(let s of [-1,1])box(x+s*w/4-2,y,4,39,paint)
  }
  for(let j=-5;j<=6;j++){
    let y=j*900+90;
    if(y<Y-520||y>Y+900)continue;
    box(340,y-136,4790,272,'#ffefd2');box(340,y-125,4790,250,road);
    for(let i=0;i<roads.length;i++){
      let [x,w]=roads[i],right=x+w/2;
      if(i<roads.length-1){
        let len=roads[i+1][0]-roads[i+1][1]/2-right;
        for(let s of [-1,1])box(right,y+s*112,len,3,paint);
        for(let k=65;k<len-60;k+=70)box(right+k,y,36,4,paint);
        for(let k=-97;k<100;k+=23)box(right+17,y+k,44,12,paint)
      }
      for(let s of [-1,1]){
        for(let k=-w/2+24;k<w/2-18;k+=23)box(x+k,y+s*163-22,12,44,paint);
        box(x+ (s>0?0:-w/2+13),y+s*199,w/2-13,5,paint);
        if(w>300)at(x+s*60,y+s*420,s>0?0:PI,()=>path('#fffce3dd',[-5,30,5,30,5,-4,18,1,0,-31,-18,1,-5,-4]))
      }
    }
  }
  for(let k=0;k<18000;k++){
    let x=X+rand()*640,y=Y+rand()*640;
    if(x>236)box(x,y,rand()*3,1+rand(),k%2?'#ffffff19':'#140f2321')
  }
  for(let b of blocks){
    if(b.x>X+920||b.x+b.w<X-80||b.y>Y+800||b.y+b.h<Y-160)continue;
    roof(b);
    if(!b.i){
      for(let k of [35,195,375])cafe(862,b.y+k);
      for(let k of [110,285])parasol(896,b.y+k);
    }
  }
  for(let x of [300,810,1325,1680,2110,2620,3100,3460,3835,4390,4810]){
    if(x<X-130||x>X+760)continue;
    for(let j=Math.floor(Y/900)-1;j<=Math.floor(Y/900)+1;j++)
      for(let offset of (x===300?[40,276,518,730]:[258,780])){
        let y=j*900+offset;
        seed=x*51+y+50000;
        c.shadowColor='#17232b59';c.shadowOffsetX=23;c.shadowOffsetY=30;
        palmSprite(x,y);c.shadowColor='transparent'
      }
  }
  for(let k=0;k<640;k+=32){
    const stripe=k%64?'#ed5338':'#fff4d2';
    if(X>=0)for(let y of [-4490,4475])box(X+k,y,32,15,stripe);
    box(5128,Y+k,15,32,stripe)
  }
  c=screenCtx;return canvas
}
function sedan(){
  const t=car.kit;
  at(car.x,car.y,car.a,()=>{
    box(-23,-53,67,132,'#131d2b66',16);
    for(let s of [-1,1]){
      for(let y of [-44,27])box(s*30-5,y,10,24,'#121826',3);
      box(s*(28+9*t)-4,-34,8,78,ink,2);
      box(s*(27+8*t)-4,-34,8,75,'white',2)
    }
    box(-31-8*t,-65-10*t,62+16*t,15,ink,6);
    box(-32,-64,64,132,'#202632',13);
    box(-31,-63,62,128,'#c6d6df',12);
    box(-29,-62,56,124,'#fff',10);
    box(-14,-63,28,4,ink,2);
    for(let s of [-1,1]){
      box(s*20-7,-62,14,7,'#fff7b2',3);
      box(s*32-6,-23,12,8,ink,3);box(s*32-6,-24,12,5,'white',3);
      box(s*21-8,56,16,8,'#961831',2);box(s*21-7,56,14,5,keys.KeyS||keys.ArrowDown?'#ff8b57':'#ff343a',2);
      path('#dae2ea',[s*22,-52,s*19,-34,s*25,-31]);
    }
    box(-27,-32,54,80,'#142131',9);
    path('#36516a',[-25,-26,-20,-30,20,-30,25,-26,20,-10,-20,-10]);
    path('#84acbe66',[-23,-26,-17,-30,9,-30,-12,-10,-20,-10]);
    box(-21,32,42,13,'#32475a',4);
    box(-22,-11,44,45,'#cedae5',6);box(-21,-10,41,41,'#fff',6);
    box(-9,60,18,4,'#ffcb41');
    if(t<1)at(0,8,0,()=>{
      c.scale(1-t,1-t);
      box(-18,-8,37,21,ink,4);box(-17,-9,34,18,'white',3);label('TAXI',0,4,13,ink,'900')
    });
    if(t>0)at(0,54,0,()=>{
      c.scale(t,t);
      for(let x of [-24,21])box(x,-7,5,16,ink);
      box(-43,-3,86,13,ink,2);box(-40,-4,80,8,'white',2);
      for(let x of [-44,39])box(x,-9,5,20,ink,2)
    })
  })
}
function prop(o){
  at(o.x,o.y,.13,()=>{
    box(-11,-9,31,31,shade,4);
    if(o.fruit){
      box(-18,-18,36,36,'#8e4a29');box(-16,-16,32,32,'#e3a34a');box(-13,-13,26,26,'#693924');
      for(let i=0;i<9;i++)dot(i%3*9-9,Math.floor(i/3)*9-9,4.6,i%3?'#ff9821':'#e83b18')
    }else{
      box(-13,-13,26,26,ink,3);dot(0,0,12,'#fc5320');dot(-1,-2,8,'white');dot(-2,-3,5,'#ff5513')
    }
  })
}
const keys={};
let speed=0,slip=false,time=0,muted=false,audio,master,engine,bass,squeal,rumble;
function wake(){
  if(!window.AudioContext)return;
  if(audio){if(audio.state==='suspended')audio.resume();return}
  audio=new AudioContext();master=audio.createGain();master.connect(audio.destination);
  master.gain.value=muted?0:.32;
  function channel(src){
    let gain=audio.createGain();gain.gain.value=0;src.connect(gain).connect(master);src.start();return {src,gain:gain.gain}
  }
  engine=channel(audio.createOscillator());engine.src.type='triangle';
  bass=channel(audio.createOscillator());bass.src.type='sawtooth';
  squeal=channel(audio.createOscillator());
  const buffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
  let samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  let noise=audio.createBufferSource();noise.buffer=buffer;noise.loop=true;rumble=channel(noise)
}
function shiftMode(){
  car.race=!car.race;
  if(!audio)return;
  for(let i=0;i<3;i++){
    let osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+i*.22;
    osc.type=i===1?'sawtooth':'square';
    osc.frequency.setValueAtTime(i===1?(car.race?155:610):170,start);
    osc.frequency.exponentialRampToValueAtTime(i===1&&car.race?610:40,start+.22);
    gain.gain.setValueAtTime(.17,start);gain.gain.exponentialRampToValueAtTime(.001,start+(i===1?.32:.11));
    osc.connect(gain).connect(master);osc.start(start);osc.stop(start+.35)
  }
}
function mix(){
  if(!audio)return;
  const set=(p,v)=>p.setTargetAtTime(v,audio.currentTime,.04);
  set(master.gain,muted||document.hidden?0:.32);
  set(engine.src.frequency,54+speed*1.38+sin(time*28)*2);set(engine.gain,.23+speed*.001);
  set(bass.src.frequency,35+speed*.43);set(bass.gain,.035+car.kit*.17);
  set(squeal.src.frequency,1050+sin(time*45)*100);set(squeal.gain,slip?.21:0);
  set(rumble.gain,slip?.27:speed*.00015)
}
addEventListener('keydown',e=>{
  wake();
  if(e.code==='Space'&&e.target.tagName==='BUTTON')return;
  if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
  if(!e.repeat&&['KeyE','ShiftRight','ShiftLeft'].includes(e.code))shiftMode();
  keys[e.code]=true
});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));
document.addEventListener('visibilitychange',mix);
document.addEventListener('click',e=>{
  wake();
  if(e.target.id==='mode')shiftMode();
  if(e.target.id==='sound')muted=!muted;
  if(e.target.id==='full'){
    if(document.fullscreenElement)document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(()=>{});
  }
  e.target.blur()
});
function emit(x,y,color,smoke=false){
  let a=Math.random()*TAU,v=Math.random()*(smoke?46:280);
  bits.push({x,y,vx:cos(a)*v,vy:sin(a)*v,color,life:smoke?.55:1,smoke})
}
function step(dt){
  time+=dt;
  const p=car,t=p.kit=clamp(p.kit+(p.race?1:-1)*dt*1.8,0,1);
  const gas=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown));
  const steer=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft));
  const brake=keys.Space;
  let f=p.vx*sin(p.a)-p.vy*cos(p.a);
  p.a+=steer*dt*(1.85+t*.65+(brake?.75:0))*clamp(f/125,-1,1)/(1+speed*.0016);
  let sx=sin(p.a),sy=-cos(p.a);
  f=p.vx*sx+p.vy*sy;
  let lateral=(-p.vx*sy+p.vy*sx)*Math.exp(-dt*(brake?1.35:11-t*6));
  f+=gas*dt*(f*gas<0?570:245+t*330);
  f*=Math.exp(-dt*(brake?1.35:gas?0:.62));
  if(!gas&&Math.abs(f)<1)f=0;
  let limit=(140+140*t)*3.6;
  f=clamp(f,-170,limit);
  let factor=Math.min(1,limit/(hypot(f,lateral)||1));
  p.vx=(f*sx-lateral*sy)*factor;p.vy=(f*sy+lateral*sx)*factor;
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  // Three circles approximate the body and resolve impacts along surface normals.
  for(let d of [-38,0,38]){
    let x=p.x+d*sx,y=p.y+d*sy;
    function contact(dx,dy){
      let len=hypot(dx,dy);
      if(len>=31||!len)return;
      dx/=len;dy/=len;
      p.x+=dx*(31-len);p.y+=dy*(31-len);
      let push=Math.min(0,dx*p.vx+dy*p.vy)*1.23;
      p.vx-=push*dx;p.vy-=push*dy
    }
    for(let b of blocks)contact(x-clamp(x,b.x,b.x+b.w),y-clamp(y,b.y,b.y+b.h));
    for(let o of objects)if(!o.broken&&hypot(x-o.x,y-o.y)<45){
      o.broken=true;
      for(let i=0;i<15;i++)emit(o.x,o.y,o.fruit?['#ffac1d','#b46228','#ed4123','#96bf32'][i%4]:i%2?'#ff5324':'white')
    }
    if(x<284){p.x+=284-x;p.vx=Math.abs(p.vx)*.25}
    if(x>5100){p.x-=x-5100;p.vx=-Math.abs(p.vx)*.25}
    if(Math.abs(y)>4450){p.y-=y-Math.sign(y)*4450;p.vy*=-.2}
  }
  speed=hypot(p.vx,p.vy)/3.6;
  slip=speed>18&&(brake||Math.abs(lateral)>147);
  if(slip)for(let s of [-24,24]){
    let x=p.x-sx*44-sy*s,y=p.y-sy*44+sx*s;
    marks.push([x,y,x-p.vx*dt,y-p.vy*dt]);
    if(Math.random()<dt*38)emit(x,y,'#e6e9ec',true)
  }
  if(marks.length>2200)marks.splice(0,2);
  for(let i=bits.length-1;i>=0;i--){
    let b=bits[i];b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    b.vx*=1-dt*2;b.vy*=1-dt*2;
    if(b.life<=0)bits.splice(i,1)
  }
}
function hud(){
  const accent=car.race?'#ff633a':yellow;
  const panel='#091422ed';
  box(24,24,235,66,panel,13);
  at(42,0,0,()=>{
    c.transform(1,0,-.18,1,0,0);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)if((i+j)%2===0)box(7+i*9,43+j*9,9,9,yellow);
    label('TAXI',63,67,37,yellow,'1000','left');
    label('13',186,66,21,'white','900')
  });
  box(196,42,2,29,'#536070');
  for(let x of [1198,1256])box(x-48,24,48,48,panel,10);
  c.lineJoin='round';c.lineCap='round';
  path('white',[1162,44,1167,44,1174,38,1174,58,1167,52,1162,52]);
  if(muted){path('white',[1179,44,1187,52],2);path('white',[1187,44,1179,52],2)}
  else for(let r of [7,12]){
    c.beginPath();c.arc(1173,48,r,-.8,.8);c.strokeStyle='white';c.lineWidth=2;c.stroke()
  }
  for(let x of [-1,1])for(let y of [-1,1])path('white',[1232+x*4,48+y*10,1232+x*10,48+y*10,1232+x*10,48+y*4],2.5);
  at(114,595,0,()=>{
    dot(0,0,91,panel);dot(0,0,85,'#dfe8de');dot(0,0,83,'#34445a');c.clip();
    let scale=.055;
    box(-400,-100,400+(236-car.x)*scale,200,'#148fbb');
    for(let b of blocks)box((b.x-car.x)*scale-3,(b.y-car.y)*scale-3,b.w*scale+6,b.h*scale+6,'#637084',3);
    for(let [x,w] of roads)box((x-w/2-car.x)*scale,-100,w*scale,200,'#c2c7bd');
    for(let j=-5;j<=6;j++)box((340-car.x)*scale,(j*900-35-car.y)*scale,265,14,'#c2c7bd');
    at(0,0,car.a,()=>{
      path(ink,[0,-17,13,13,0,8,-13,13]);path(accent,[0,-13,9,9,0,5,-9,9])
    });
    dot(0,-65,12,ink);label('N',0,-61,12)
  });
  box(30,650,168,47,panel,8);
  label('M A R S E I L L E',114,666,11,yellow);
  label(car.x<1100?'VIEUX-PORT':car.x<2800?'LE PANIER':'MARSEILLE',114,687,16);
  at(1145,591,0,()=>{
    dot(0,0,112,panel);dot(0,0,107,'#536173');dot(0,0,105,ink);
    for(let i=0;i<=60;i++)at(0,0,(i-30)*PI/40,()=>{
      box(-1.5,-98,3,i%5?7:13,i>48?'#ff543b':i<=speed/5?accent:'#8b97a5',1)
    });
    for(let i=0;i<=6;i++){
      let a=(i-3)*PI/4;
      label(i*50,71*sin(a),-71*cos(a)+4,12)
    }
    at(0,0,(speed/5-30)*PI/40,()=>path(accent,[-5,-52,0,-100,5,-52]));
    label(String(Math.round(speed)).padStart(3,'0'),-2,15,51,'white','italic 900');
    label('КМ/Ч',0,36,13,'#b1bccb');
    box(-22,57,44,28,accent,7);label(car.vx*sin(car.a)-car.vy*cos(car.a)<-2?'R':speed<1?'N':Math.min(6,1+Math.floor(speed/47)),0,78,20,ink,'900')
  });
  box(518,562,244,45,panel,12);
  dot(545,582,5,accent);
  label(car.race?'ГОНОЧНЫЙ РЕЖИМ':'ОБЫЧНОЕ ТАКСИ',650,587,15,'white','italic 900');
  box(500,604,280,52,ink,10);box(500,600,280,52,accent,10);
  box(515,610,32,32,ink,6);label('E',531,633,19,accent,'900');
  label('ТРАНСФОРМАЦИЯ',645,633,18,ink,'italic 900');
  for(let i=0;i<2;i++)path(ink,[744+i*9,620,749+i*9,626,744+i*9,632],3);
  box(418,665,444,36,panel,10);
  label('WASD',458,688,14,yellow);
  for(let i=0;i<4;i++)at(492+i*13,683,i*PI/2,()=>{path(yellow,[0,5,0,-5],1.6);path(yellow,[-4,-1,0,-5,4,-1],1.6)});
  label('Езда',567,688,14);box(604,675,1,16,'#697078');
  label('ПРОБЕЛ',654,688,14,yellow);label('Дрифт',723,688,14);
  label('E / SHIFT',808,688,14,yellow);box(762,675,1,16,'#697078');
  c.lineCap='butt';c.lineJoin='miter'
}
function render(){
  const zoom=1-car.kit*.17-speed*.00039;
  const cx=car.x+car.vx*.12,cy=car.y+car.vy*.12;
  c.save();c.translate(640,390);c.scale(zoom,zoom);c.translate(-cx,-cy);
  for(let x=Math.floor((cx-641/zoom)/640)*640;x<cx+641/zoom;x+=640)
    for(let y=Math.floor((cy-391/zoom)/640)*640;y<cy+332/zoom;y+=640){
      let key=x+','+y;
      if(!tiles.has(key)){
        tiles.set(key,paintTile(x,y));
        if(tiles.size>40)tiles.delete(tiles.keys().next().value)
      }
      c.drawImage(tiles.get(key),x,y,640.5,640.5)
    }
  for(let m of marks)path('#15191eb0',m,6);
  for(let o of objects)if(!o.broken&&Math.abs(o.x-cx)<960&&Math.abs(o.y-cy)<600)prop(o);
  sedan();
  for(let b of bits){
    c.globalAlpha=b.smoke?b.life*.7:Math.min(1,b.life*4);
    dot(b.x,b.y,b.smoke?29-b.life*43:5,b.color)
  }
  c.restore();
  if(car.kit>0)for(let i=0;i<64;i++){
    let a=i*2.4,r=.78+(time*(.36+speed*.003)+i*.77)% .5;
    let x=cos(a)*730,y=sin(a)*437;
    c.globalAlpha=car.kit*(.14+speed*.001);
    path('white',[640+x*r,360+y*r,640+x*(r+.18),360+y*(r+.18)],i%3+1)
  }
  c.globalAlpha=1;hud()
}
let previous=performance.now(),accumulator=0;
function frame(now){
  accumulator+=Math.min(.1,(now-previous)/1000);previous=now;
  while(accumulator>=1/120){step(1/120);accumulator-=1/120}
  mix();render();requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
