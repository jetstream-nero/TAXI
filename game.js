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
const car={x:665,y:390,a:0,vx:0,vy:0,race:false,kit:0};
const roads=[[550,420],[1490,210],[2360,340],[3270,180],[4110,380],[5010,240]];
const blocks=[],objects=[],marks=[],bits=[];
for(let j=-23;j<=5;j++){
  const y=j*900+215;
  for(let i=0;i<roads.length-1;i++){
    let [x,w]=roads[i], [end,width]=roads[i+1];
    if(i===0&&j<=-6)continue;
    let left=x+w/2+ (i===0?255:105);
    blocks.push({x:left,y:y+90,w:end-width/2-85-left,h:490,i,j});
    for(let k=0;k<3;k++)objects.push({x:x+w/2-20-k*7,y:y+50+k*52});
    for(let k=0;k<5;k++)objects.push({x:x+w/2+25+k%2*43,y:y+325+Math.floor(k/2)*45,fruit:true});
  }
}
initCity();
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
  seed=1500000+X+Y*37;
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
    if(Y<4600&&Y> -5300)for(let y=Math.floor(Y/350)*350;y<Y+850;y+=350){
      boat(135,y+282);boat(32,y+282);boat(-71,y+282)
    }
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
  for(let j=-23;j<=6;j++){
    let y=j*900+90;
    if(y<Y-520||y>Y+900)continue;
    if(j<=-6)continue;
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
    if(!b.terminal&&!b.special)roof(b);
  }
  districtArt(X,Y);
  for(let x of [300,810,1325,1680,2110,2620,3100,3460,3835,4390,4810]){
    if(x<X-130||x>X+760)continue;
    for(let j=Math.floor(Y/900)-1;j<=Math.floor(Y/900)+1;j++)
      for(let offset of (x===300?[40,276,518,730]:[258,780])){
        let y=j*900+offset;
        if(y< -4600&&x<1500)continue;
        seed=x*51+y+50000;
        c.shadowColor='#17232b59';c.shadowOffsetX=23;c.shadowOffsetY=30;
        palmSprite(x,y);c.shadowColor='transparent'
      }
  }
  for(let k=0;k<640;k+=32){
    const stripe=k%64?'#ed5338':'#fff4d2';
    if(X>=0)for(let y of [-20690,11735])box(X+k,y,32,15,stripe);
    box(5128,Y+k,15,32,stripe)
  }
  landscape(X,Y);
  c=screenCtx;return canvas
}
function ramp(v,start,end){
  const u=clamp((v-start)/(end-start),0,1);
  return u*u*(3-2*u)
}
function sedan(){
  const t=car.kit,kit=ramp(t,0,1),wing=ramp(t,.28,1);
  const vibration=ramp(speed,180,295);
  at(car.x+vibration*sin(time*163),car.y+vibration*cos(time*145),car.a,()=>{
    box(-29,-81,77,181,'#09162a55',19);
    box(-26,85,11,7,ink,2);box(-24,87,7,3,'#9dacbe');
    if(drive.flame>0){
      const h=drive.flame*185*(1+.25*sin(time*110));
      c.shadowBlur=12;c.shadowColor='#ff8822';
      path('#ff7924',[-27,91,-20,93+h,-14,91]);
      path('#ffe793',[-26,91,-23,91+h*.7,-15,91]);
      path('#39baff',[-26,90,-19,93+h*.36,-15,90]);
      c.shadowBlur=0
    }
    const steel=c.createLinearGradient(-37,0,37,0);
    for(let [n,color] of [[0,'#93a5b8'],[.08,'#fff'],[.32,'#edf4ff'],[.54,'white'],[.85,'#e5edf7'],[1,'#879db5']])steel.addColorStop(n,color);
    for(let s of [-1,1])at(0,0,0,()=>{
      c.scale(s,1);
      box(31+kit*9,-54,5,121,ink,2);
      box(27+kit*9,-53,8,117,steel,3);
      for(let y of [-54,54]){
        box(27+kit*8,y-16,11,32,ink,4);
        path(steel,[26,y-25,35+kit*7,y-14,37+kit*7,y+14,28,y+25])
      }
    });
    at(0,-85-15*kit,0,()=>{
      box(-36-6*kit,-5,72+12*kit,16,ink,5);
      box(-35-4*kit,-2,70+8*kit,20,steel,5);
      box(-24,0,48,5,ink,2);
      if(kit>.1)for(let x of [-27,-10,10,27]){
        dot(x,5,6,ink);dot(x,5,4.7,'#ffd659');dot(x,4,3.8,'#fffdec')
      }
    });
    box(-37,-88,74,177,ink,14);box(-36,-87,72,174,steel,13);
    box(-25,-85,50,8,ink,3);box(-15,-82,30,1,'#8fa2b1');
    box(-5,-85,10,9,'#274064',2);
    // Silver lion on the grille.
    path('white',[-3,-83,0,-84,2,-81,4,-83,4,-80,1,-80,3,-77,0,-78,-2,-77,-1,-80,-4,-81,0,-81]);
    path('#132638',[-31,-29,-24,-34,24,-34,31,-29,30,43,24,61,-24,61,-30,43]);
    path('#355875',[-29,-28,-23,-32,23,-32,29,-28,23,-5,-23,-5]);
    path('#89c7e259',[-27,-27,-20,-32,5,-32,-18,-5,-23,-5]);
    path('#b5e5ff55',[12,-32,18,-32,-5,-5,-11,-5]);
    path('#355575',[-21,39,21,39,25,57,-25,57]);
    for(let y=44;y<57;y+=4)box(-21,y,42,.8,'#a4bfcd77');
    for(let s of [-1,1])at(0,0,0,()=>{
      c.scale(s,1);
      path('#263b4b',[10,-84,32,-81,34,-71,14,-77]);
      path('#fffee1',[12,-83,31,-80,32,-74,15,-78]);
      path('#ffa01e',[29,-80,32,-79,33,-74,30,-75]);
      path('#c2d0e0',[14,-75,25,-36,20,-38]);
      path('white',[13,-75,19,-37,14,-36]);
      path('#8194a8',[30,-72,32,-37,29,-30],1);
      path('#081c30',[1,-31,20,-29,24,-26],1.6);
      path('white',[30,-30,23,-6,24,35,29,53,21,39,20,-6]);
      box(24,12,8,4,'#adbfd1');
      box(28,-19,17,9,ink,4);box(32,-19,13,6,'white',3);
      path('#871828',[10,77,34,72,32,84,11,85]);
      path(drive.braking?'#ff8b57':'#ef2435',[12,78,33,74,31,82,12,83]);
      box(13,79,8,2,drive.gear===-1?'white':'#ffb888');
      if(wing&&speed>155){
        c.globalAlpha=wing*ramp(speed,155,260)*.65;
        for(let i=0;i<3;i++){
          let x=46+i*3;
          path('white',[x,65,x+sin(time*36+i)*3,115,x+8+i,150+24*sin(time*22+i)],1.8-i*.5)
        }
        c.globalAlpha=1
      }
    });
    box(-24,-7,48,48,steel,7);box(-21,-5,42,42,'#fff',6);
    box(-22,60,44,2,'#bfcdd9');box(-10,80,20,5,'#ffcc42',1);
    const sign=1-ramp(t,0,.46),vents=ramp(t,.4,.93);
    if(sign)at(0,15,0,()=>{
      c.scale(1,sign);box(-20,-11,40,23,ink,4);box(-19,-11,38,19,'white',3);
      label('TAXI',0,4,14,ink,'900')
    });
    if(vents)for(let x of [-11,11])at(x,14,0,()=>{
      c.scale(1,vents);box(-9,-12,18,28,'#96aabe',4);
      box(-8,-12,16,25,'white',4);box(-7,-12,14,10,ink,3);
      for(let y of [2,6,10])box(-5,y,10,2,'#465368')
    });
    if(wing)at(0,66+wing*5,0,()=>{
      c.scale(wing,wing);
      for(let x of [-34,29])box(x,-12,5,24,ink);
      for(let y of [-12,0]){
        box(-50,y,100,11,ink,3);box(-47,y,94,6,steel,2)
      }
      for(let x of [-51,45])box(x,-15,6,30,ink,2)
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
// Accessory state stays separate from the body artwork.
const rig={wheel:0,yaw:0,roll:0,pitch:0,kick:0,tracks:false,tread:0,
  tank:1,plume:0,boost:false,empty:false,air:0,duration:1,height:0,wing:0,chute:0,
  open:0,cool:0,surface:'road',belt:0};
function deployBrake(){
  if(!rig.chute){rig.chute=1.65;effect('air')}
}
function accessories(dt){
  const r=rig,allowed=car.race&&car.kit>.95;
  r.kick*=Math.exp(-dt*12);
  r.chute=Math.max(0,r.chute-dt);
  r.cool=Math.max(0,r.cool-dt);
  if(!car.race)r.tracks=false;
  r.tread=clamp(r.tread+(r.tracks?1:-1)*dt*3,0,1);
  r.belt=(r.belt+speed*dt*2)%9;
  r.surface=terrain(car);
  const held=keys.KeyN||keys.AltLeft;
  if(!held)r.empty=false;
  const fire=allowed&&held&&!r.empty&&!r.tracks&&!r.air&&!r.chute&&drive.gear>0&&!clutch()&&
    (keys.KeyW||keys.ArrowUp)&&r.surface==='road';
  if(fire&&!r.boost){effect('air');r.kick=6}
  r.boost=!!fire;
  r.plume+=(Number(r.boost)-r.plume)*dt*10;
  r.tank=clamp(r.tank+dt*(fire?-.1:held?0:.042),0,1);
  if(!r.tank)r.empty=true;
  const rampHere=launchPad(car);
  if(rampHere&&!r.air&&!r.cool&&!r.tracks&&speed>=rampHere.min){
    r.glide=allowed;
    const crossing=rampHere===jumps[0];
    r.crossing=crossing&&allowed;
    r.air=r.duration=allowed?(crossing?Math.max(1.55,1150/Math.max(300,-car.vy)):rampHere.duration):.42;
    r.cool=r.duration+1;
    r.kick=5;effect('air')
  }
  if(r.air){
    r.air=Math.max(0,r.air-dt);
    if(r.glide&&keys.Space&&!r.open)deployBrake();
    if(!r.air){
      if(r.glide&&!r.open)deployBrake();
      r.kick=9;effect('shift')
    }
  }
  r.height=Math.sin(PI*r.air/r.duration)*(r.glide?1:.32);
  r.wing=clamp(r.wing+(r.glide&&r.air?1:-1)*dt*4,0,1);
  r.open=clamp(r.open+(r.chute?1:-1)*dt*4,0,1)
}
function topSpeed(){
  if(rig.tracks)return 110;
  if(rig.surface!=='road'&&!rig.air)return rig.surface==='steps'?86:68;
  return 155+165*ramp(car.kit,0,1)+(rig.boost?50:0)
}
function chassis(dt,input){
  const r=rig,p=car;
  accessories(dt);
  const brake=keys.Space&&!r.air&&!r.chute&&!r.open;
  const rough=r.surface!=='road'&&!r.tracks;
  r.wheel+=clamp(input*PI/6-r.wheel,-dt*4.4,dt*4.4);
  const forward=p.vx*sin(p.a)-p.vy*cos(p.a);
  const steer=r.wheel/(PI/6);
  const load=clamp(steer*speed/145,-1,1);
  r.roll+=(load-r.roll)*dt*5;
  r.pitch+=((drive.braking?1:drive.load*-.45)-r.pitch)*dt*6;
  // Front loading controls turn-in, rear loading controls sideslip and recovery.
  const front=(1+.15*r.pitch-.13*Math.abs(r.roll))*(rough?.72:1);
  const rear=(brake?1.1:r.tracks?14:11-3.2*p.kit)*(1-.18*r.pitch-.23*Math.abs(r.roll))*(rough?.55:1);
  const turn=steer*front*clamp(forward/135,-1,1)*(2.18+.58*p.kit+(brake?.88:0))/(1+speed*.00165);
  r.yaw+=((r.air||r.chute?0:turn)-r.yaw)*dt*(r.chute?22:8.8-speed*.009);
  p.a+=r.yaw*dt;
  const sx=sin(p.a),sy=-cos(p.a);
  let lateral=(-p.vx*sy+p.vy*sx)*Math.exp(-dt*(r.chute?28:r.air?1.5:rear));
  let f=p.vx*sx+p.vy*sy;
  if(r.chute)f*=Math.exp(-dt*(r.air&&r.crossing?.075:.86));
  else if(!r.air)f=transmission(f,dt);
  if(brake)f*=Math.exp(-dt*1.35);
  p.vx=f*sx-lateral*sy;p.vy=f*sy+lateral*sx;
  if(rough&&!r.air&&speed>18&&Math.random()<dt*17)
    emit(p.x-sx*64,p.y-sy*64,r.surface==='snow'?'#f7ffff':'#bf8851',true);
  return {sx,sy,brake,lateral}
}
function attachments(){
  const r=rig;
  at(car.x,car.y,car.a,()=>{
    if(r.open){
      const y=95+110*r.open;
      for(let x of [-95,-42,0,42,95])path('#e5edf5',[x*.2,78,x*r.open,y],2);
      at(0,y,.045*sin(time*11),()=>{
        c.scale(r.open,r.open);
        for(let i=0;i<8;i++){
          const a=i*PI/8;
          c.beginPath();c.moveTo(0,-12);
          c.arc(0,0,99,a,a+PI/8+.005);c.closePath();
          c.fillStyle=i%2?'#f34d2b':'#f9f4e3';c.fill()
        }
        box(-99,-6,198,12,'#293b50',6);label('M R S',0,45,19,ink)
      })
    }
    for(let s of [-1,1])at(0,0,0,()=>{
      c.scale(s,1);
      if(r.wing){
        c.translate(25,0);c.scale(r.wing,1);
        path(ink,[0,-26,132,27,135,56,0,35]);
        path('#fff',[0,-23,129,29,131,52,0,31]);
        path('#b3cadf',[20,15,118,39,126,50,12,30]);
        path('#1157ad',[109,21,117,24,117,50,109,49]);
        path('#e53d39',[123,26,129,29,131,52,123,51])
      }
      if(r.boost){
        const h=245+28*sin(time*51+s);
        c.shadowBlur=22;c.shadowColor='#147bff';
        path('#155afa',[7,89,20,h,33,89]);
        path('#39e5ff',[11,89,20,h-35,29,89]);
        path('white',[15,89,20,155,25,89])
      }
      if(!r.tread&&Math.abs(r.wheel)>.005)at(34+car.kit*8,-54,r.wheel*s,()=>{
        box(-7,-19,14,38,'#0a1119',4);
        for(let y=-15;y<16;y+=6)box(-6,y,12,2,'#44505c')
      })
    })
  })
}
function drawTaxi(){
  const r=rig;
  c.save();
  if(r.height){
    at(car.x+40*r.height,car.y+42*r.height,car.a,()=>box(-47,-95,94,190,'#08132f66',27));
    c.translate(car.x,car.y-34*r.height);c.scale(1+r.height*.22,1+r.height*.22);c.translate(-car.x,-car.y)
  }
  attachments();sedan();
  if(r.tread)at(car.x,car.y,car.a,()=>{
    for(let side of [-1,1])for(let y of [-49,51])at(side*35,y,0,()=>{
      c.scale(side*r.tread,1);
      path('#09111c',[0,-42,14,-41,32,-7,32,8,14,41,0,42]);
      path('#435061',[4,-32,11,-32,27,0,11,32,4,32]);
      for(let [x,z] of [[9,-27],[19,0],[9,27]]){dot(x,z,7,ink);dot(x,z,4,'#a2b3bb')}
      for(let k=-38+r.belt;k<39;k+=9)box(25-Math.abs(k)*.45,k,8,4,'#708090')
    })
  });
  c.restore()
}
function gadgetPanel(){
  const r=rig;
  const items=[['E','ТУРБО',car.race],['N','АЗОТ',r.boost],['G','ГУСЕНИЦЫ',r.tracks],['АВТО',r.open?'ПАРАШЮТ':'КРЫЛЬЯ',r.wing||r.open]];
  box(24,353,226,93,'#091422ed',11);
  items.forEach(([key,name,on],i)=>{
    const x=35+i%2*108,y=364+Math.floor(i/2)*40,w=i===3?39:21;
    box(x,y,w,21,on?'#54e6f4':'#36465a',5);
    label(key,x+w/2,y+15,12,on?ink:'white');
    label(name,x+w+5,y+15,11,on?'#55edff':'#e5edf7','bold','left')
  });
  box(143,389,93,4,'#475365');box(143,389,93*r.tank,4,'#60ddff');
  if(r.boost){box(563,110,154,32,ink,8);label('N₂O   •   '+Math.ceil(r.tank*100)+'%',640,132,16,'#55eaff')}
}

const keys={};
let speed=0,slip=false,time=0,muted=false,settings=false;
const ratios=[0,66,119,182,251,320], redline=7600;
const drive={mode:0,gear:0,rpm:850,load:0,cut:0,flame:0,grind:0,braking:false,limiter:false};
try{drive.mode=Number(localStorage.getItem('taxi.transmission'))||0}catch{}
if(![0,1,2].includes(drive.mode))drive.mode=0;
const clutch=()=>drive.mode===2&&!!(keys.KeyC||keys.ControlLeft);
const ceiling=g=>g===-1?43:g===5&&rig.boost?370:ratios[g];
function pop(){
  drive.flame=.17;
  effect('pop');
  if(car.kit>.5)effect('air')
}
function change(g,manual=false){
  const d=drive;
  if(g===d.gear||g>5||g< -1)return;
  if(manual&&d.mode===2&&!clutch()){
    d.grind=.38;d.cut=.32;car.vx*=.83;car.vy*=.83;
    effect('grind');return
  }
  const along=(car.vx*sin(car.a)-car.vy*cos(car.a))/3.6;
  if(g&&((g* Math.sign(along)<0&&Math.abs(along)>2)||Math.abs(along)>ceiling(g)+2))return;
  if(d.gear&&speed>8)pop();
  if(manual||speed>8)effect('shift');
  if(speed>8)rig.kick=4;
  d.gear=g;d.cut=speed>8?.115:0;d.limiter=false
}
function manualShift(delta){
  if(drive.mode&&!settings&&!city.map)change(drive.gear+delta,true)
}
function transmission(f,dt){
  const d=drive,km=Math.abs(f)/3.6;
  for(let key of ['cut','flame','grind'])d[key]=Math.max(0,d[key]-dt);
  const up=keys.KeyW||keys.ArrowUp,down=keys.KeyS||keys.ArrowDown;
  if(!d.mode&&!d.cut){
    if(km<1)change(down?-1:up?1:0);
    else if(f>0){
      if(d.gear<1)change(Math.min(5,1+ratios.slice(1).filter(v=>v<km).length));
      else if(km>=ratios[d.gear]-.2&&d.gear<5&&(d.gear<3||car.kit>.1))change(d.gear+1);
      else if(d.gear>1&&km<ratios[d.gear-1]*.77)change(d.gear-1)
    }else change(-1)
  }
  const g=d.gear,dir=Math.sign(g),connected=g!==0&&!clutch();
  const gas=d.mode?up:(g<0?down:up);
  d.braking=!!(d.mode?down:(g<0?up:down));
  const cap=topSpeed();
  const max=connected?Math.min(cap,ceiling(g)):cap;
  if(km>=max-.01&&connected)d.limiter=true;
  else if(km<max-1.6||!connected)d.limiter=false;
  const throttle=!!gas&&!d.braking;
  if(d.throttle&&!throttle&&d.rpm>1600&&!d.cut)pop();
  d.throttle=throttle;
  const power=throttle&&!d.cut&&!d.limiter;
  d.load+=(Number(power)-d.load)*dt*17;
  const ratio=connected?km/ceiling(g):0;
  let rpm=connected?Math.max(850+750*d.load,ratio*redline):850+6850*d.load;
  if(d.cut)rpm*=.86;
  d.rpm+=(clamp(rpm,850,7900)-d.rpm)*dt*28;
  if(d.braking)return Math.sign(f)*Math.max(0,Math.abs(f)-dt*285);
  if(km>cap+.1)return Math.sign(f)*Math.max(cap*3.6,Math.abs(f)-dt*(rig.tracks?620:145));
  if(connected&&power){
    const torque=.78+.30*sin(PI*ratio);
    const pull=g<0?13:[0,38,31,26,21,17][g]+car.kit*[0,15,16,19,19,19][g]+(rig.boost?32:0);
    f+=dir*dt*3.6*pull*torque*d.load;
    if(f*dir>max*3.6)f=dir*3.6*max
  }else{
    const drag=d.limiter?10:1.9+km*.016+(connected&&!d.cut?3:0);
    f=Math.sign(f)*Math.max(0,Math.abs(f)-drag*dt*3.6)
  }
  return f
}
let audio,master,filter,noiseBuffer,squeal,rumble,turbo;
const voices=[],samples={};
function channel(src,dest=master){
  const node=audio.createGain();node.gain.value=0;
  src.connect(node).connect(dest);src.start();return {src,gain:node.gain}
}
function tone(type,dest){
  const src=audio.createOscillator();src.type=type;return channel(src,dest)
}
function noise(){
  const src=audio.createBufferSource();src.buffer=noiseBuffer;src.loop=true;return src
}
async function loadSample(name){
  try{
    const response=await fetch('sounds/'+name+'.mp3');
    if(!response.ok)return;
    const buffer=await audio.decodeAudioData(await response.arrayBuffer());
    if(name==='engine'){
      const src=audio.createBufferSource();src.buffer=buffer;src.loop=true;
      samples.engine=channel(src)
    }else samples[name]=buffer
  }catch{/* Synthesis stays active without decodable audio. */}
}
function wake(){
  if(!window.AudioContext)return;
  if(audio){if(audio.state==='suspended')audio.resume();return}
  audio=new AudioContext();master=audio.createGain();master.gain.value=0;
  master.connect(audio.createDynamicsCompressor()).connect(audio.destination);
  filter=audio.createBiquadFilter();filter.type='lowpass';filter.Q.value=.58;filter.connect(master);
  for(let [type,multiple,level] of [['triangle',.75,.44],['triangle',1.5,.32],['sawtooth',1.493,.1],['triangle',3,.21],['sawtooth',3.014,.055]]){
    voices.push({...tone(type,filter),multiple,level})
  }
  noiseBuffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
  let data=noiseBuffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  squeal=tone('sine');turbo=tone('sine');rumble=channel(noise());
  if(location.protocol!=='file:')for(let name of ['engine','shift','transform'])loadSample(name)
}
function effect(name){
  if(!audio||muted||settings)return;
  if(samples[name]){
    const src=audio.createBufferSource();src.buffer=samples[name];src.connect(master);src.start();return
  }
  function burst(delay,length,hz,end,volume,type){
    const start=audio.currentTime+delay,src=type?audio.createOscillator():noise();
    const env=audio.createGain(),band=audio.createBiquadFilter();
    band.type='bandpass';band.Q.value=.85;
    if(type)src.type=type;
    const pitch=type?src.frequency:band.frequency;
    pitch.setValueAtTime(hz,start);pitch.exponentialRampToValueAtTime(end,start+length);
    env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(volume,start+.007);
    env.gain.exponentialRampToValueAtTime(.001,start+length);
    (type?src:src.connect(band)).connect(env).connect(master);
    src.start(start);src.stop(start+length)
  }
  if(name==='horn')for(let hz of [335,420])burst(0,.35,hz,hz,.16,'square');
  if(name==='siren')burst(0,.35,620,960,.11,'sine');
  if(name==='crash')burst(0,.44,780,50,1.3);
  if(name==='grind')for(let i=0;i<8;i++){
    burst(i*.035,.085,1800,390,.85);burst(i*.035,.07,170+i*21,80,.23,'square')
  }
  if(name==='transform'){
    burst(0,.58,4200,630,1.1);burst(.16,.42,110,550,.17,'sawtooth');
    for(let d of [0,.28,.54])burst(d,.135,190,43,.56,'triangle')
  }
  if(name==='shift')burst(0,.13,260,55,.5,'triangle');
  if(name==='air')burst(0,.46,5600,620,1.05);
  if(name==='pop'){burst(0,.16,135,39,.73,'triangle');burst(0,.1,1270,130,.75)}
}
function mix(){
  if(!audio)return;
  const set=(p,v)=>p.setTargetAtTime(v,audio.currentTime,.028);
  const {rpm,load,limiter}=drive,rev=rpm/8000;
  set(master.gain,muted||document.hidden||settings||city.map?0:.46);
  set(filter.frequency,185+rev*160+load*116+car.kit*40);
  for(let v of voices){
    set(v.src.frequency,rpm/60*v.multiple*(1+.004*sin(time*36)));
    set(v.gain,v.level*(.36+.56*load+.22*car.kit)*(samples.engine?.32:1)*(limiter?.82:1))
  }
  if(samples.engine){
    set(samples.engine.src.playbackRate,.58+rev*1.65);set(samples.engine.gain,.38+load*.36)
  }
  set(turbo.src.frequency,520+rev*610);set(turbo.gain,car.kit*load*rev*.009);
  set(squeal.src.frequency,690+sin(time*45)*72);set(squeal.gain,slip?.065:0);
  set(rumble.gain,slip?.23:speed*.000053)
}
function shiftMode(){car.race=!car.race;effect('transform')}
const modes=['Автомат (АКПП)','Механика (МКПП)','Механика + Сцепление'];
const descriptions=['W — газ, S — тормоз и задний ход','X / Z или колесо мыши • R → N → 1–5','Зажмите C или левый Ctrl при переключении'];
const main=document.querySelector('main');
function control(title,x,y,w,h,action){
  const btn=document.createElement('button');
  btn.title=title;btn.setAttribute('aria-label',title);
  Object.assign(btn.style,{left:x/12.8+'%',top:y/7.2+'%',width:w/12.8+'%',height:h/7.2+'%'});
  btn.onclick=action;main.append(btn);return btn
}
const gearButton=control('Настройки',1092,24,48,48,()=>menu(true));
const options=modes.map((name,i)=>control(name,392,244+i*83,496,72,()=>{
  if(i!==drive.mode){
    drive.mode=i;
    if(speed<1)drive.gear=0;
    else if(!drive.gear)drive.gear=car.vx*sin(car.a)-car.vy*cos(car.a)<0?-1:Math.min(5,1+ratios.slice(1).filter(v=>v<speed).length);
    try{localStorage.setItem('taxi.transmission',i)}catch{}
  }
  menu(false)
}));
options.push(control('Закрыть',836,162,52,52,()=>menu(false)));
function clearKeys(){for(let k in keys)keys[k]=false}
function menu(open){
  city.map=false;settings=open;clearKeys();
  for(let btn of main.querySelectorAll('button'))btn.hidden=options.includes(btn)!==open;
  gearButton.setAttribute('aria-expanded',open);
  options.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===drive.mode)))
}
menu(false);
addEventListener('keydown',e=>{
  wake();
  if(!settings&&!e.repeat&&e.code==='KeyM'){city.map=!city.map;clearKeys();return}
  if(city.map){if(e.code==='Escape')city.map=false;return}
  if(e.code==='Escape')menu(false);
  if(settings)return;
  if(e.code==='Space'&&e.target.tagName==='BUTTON')return;
  if(e.code.startsWith('Arrow')||e.code==='Space'||e.code==='ControlLeft')e.preventDefault();
  if(e.code==='AltLeft')e.preventDefault();
  if(!e.repeat&&e.code==='KeyG'&&car.race&&!rig.air&&!rig.chute){rig.tracks=!rig.tracks;effect('transform')}
  if(!e.repeat&&e.code==='KeyF')city.flash=1.6;
  if(!e.repeat&&e.code==='KeyH')city.siren=!city.siren;
  if(!e.repeat&&['KeyE','ShiftRight','ShiftLeft'].includes(e.code))shiftMode();
  if(!e.repeat&&['KeyX','KeyZ'].includes(e.code)){
    e.preventDefault();manualShift(e.code==='KeyX'?1:-1)
  }
  keys[e.code]=true
});
let wheelTime=-Infinity;
addEventListener('wheel',e=>{
  if(settings||!drive.mode||!e.deltaY)return;
  e.preventDefault();
  if(e.timeStamp-wheelTime>105){manualShift(-Math.sign(e.deltaY));wheelTime=e.timeStamp}
},{passive:false});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',clearKeys);
function instruments(accent){
  at(1116,48,0,()=>{
    box(-24,-24,48,48,'#091422ed',10);
    for(let i=0;i<8;i++)at(0,0,i*PI/4,()=>box(-2.5,-13,5,7,'white',1));
    dot(0,0,10,'white');dot(0,0,5,ink)
  });
  const d=drive;
  box(1011,392,246,85,'#091422f5',13);
  label(['АКПП','МКПП','МКПП + C'][d.mode],1026,415,14,accent,'900','left');
  label(Math.round(d.rpm/10)*10+' об/мин',1242,415,14,d.rpm>=7000?'#ff604c':'white','bold','right');
  for(let i=0;i<40;i++){
    let h=8+i*.25;
    box(1026+i*5.45,443-h,4,h,i>=35?(d.rpm>=i*200?'#ff4136':'#913737'):(d.rpm>=i*200?accent:'#435062'),1)
  }
  for(let i=0;i<=8;i++)label(i,1028+i*26.75,461,12,i>=7?'#ff6957':'#ced8e2');
  if(d.mode){
    box(976,306,281,76,'#091422ec',12);
    label('X / Z   •   колесо мыши',1116,328,15,yellow);
    label('R   N   1   2   3   4   5',1116,349,14);
    label(d.mode===2?'C / Ctrl   •   сцепление':'W — газ   •   S — тормоз',1116,369,14,clutch()?'#55f9c4':'white')
  }
  if(d.grind>0||(d.mode&&d.throttle&&d.gear&&speed>=Math.min(ceiling(d.gear),topSpeed())-2)){
    box(505,108,270,36,'#a82a21',9);
    label(d.grind?'ВЫЖМИТЕ СЦЕПЛЕНИЕ':'ОТСЕЧКА',640,132,16)
  }
  if(!settings)return;
  box(0,0,1280,720,'#06101caa');
  box(366,146,548,425,'#0d1929',20);
  label('Настройки',394,198,30,'white','900','left');
  label('КОРОБКА ПЕРЕДАЧ',395,226,14,yellow,'bold','left');
  path('white',[855,181,870,196],3);path('white',[870,181,855,196],3);
  modes.forEach((name,i)=>{
    const y=244+i*83,on=d.mode===i;
    box(392,y,496,72,on?yellow:'#213249',11);
    dot(421,y+36,10,on?ink:'#8897aa');dot(421,y+36,7,on?yellow:'#213249');
    if(on)dot(421,y+36,4,ink);
    label(name,447,y+30,20,on?ink:'white','bold','left');
    label(descriptions[i],447,y+54,15,on?ink:'#ced8e2','normal','left')
  });
  label('МКПП  •  W — газ на выбранной передаче, S — тормоз',640,519,16);
  label('Esc — вернуться в игру',640,547,14,'#98a8bb')
}
document.addEventListener('visibilitychange',mix);
document.addEventListener('click',e=>{
  wake();
  if(e.target.id==='mode'&&!city.map)shiftMode();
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
  const p=car,t=p.kit=clamp(p.kit+(p.race?1:-1)*dt/.6,0,1);
  const steer=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft));
  const {sx,sy,brake,lateral}=chassis(dt,steer);
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  // Three circles approximate the body and resolve impacts along surface normals.
  for(let d of [-52,0,52+car.kit*14]){
    let x=p.x+d*sx,y=p.y+d*sy;
    function contact(dx,dy){
      let len=hypot(dx,dy);
      if(len>=37||!len)return;
      dx/=len;dy/=len;
      p.x+=dx*(37-len);p.y+=dy*(37-len);
      let push=Math.min(0,dx*p.vx+dy*p.vy)*1.23;
      if(push< -250)impact();
      p.vx-=push*dx;p.vy-=push*dy
    }
    for(let b of blocks)if(y>b.y-40&&y<b.y+b.h+40)contact(x-clamp(x,b.x,b.x+b.w),y-clamp(y,b.y,b.y+b.h));
    if(!rig.air)smash(x,y);
    if(x<284){p.x+=284-x;p.vx=Math.abs(p.vx)*.25}
    if(x>5100){p.x-=x-5100;p.vx=-Math.abs(p.vx)*.25}
    if(y< -20650||y>11700){p.y-=y-clamp(y,-20650,11700);p.vy*=-.2}
  }
  speed=hypot(p.vx,p.vy)/3.6;
  cityStep(dt);
  slip=!rig.air&&!rig.chute&&!rig.tracks&&speed>18&&(brake||Math.abs(lateral)>147);
  if(slip)for(let s of [-29,29]){
    let x=p.x-sx*55-sy*s,y=p.y-sy*55+sx*s;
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
    for(let j=-23;j<=6;j++)box((340-car.x)*scale,(j*900-35-car.y)*scale,265,14,'#c2c7bd');
    mapDetail(scale);radarDots(scale);
    at(0,0,car.a,()=>{
      path(ink,[0,-17,13,13,0,8,-13,13]);path(accent,[0,-13,9,9,0,5,-9,9])
    });
    dot(0,-65,12,ink);label('N',0,-61,12)
  });
  box(30,650,168,47,panel,8);
  label('M A R S E I L L E',114,666,11,yellow);
  label(districtName(),114,687,16);
  at(1145,591,0,()=>{
    dot(0,0,112,panel);dot(0,0,107,'#536173');dot(0,0,105,ink);
    for(let i=0;i<=80;i++)at(0,0,(i-40)*3*PI/160,()=>{
      box(-1.5,-98,3,i%5?7:13,i>64?'#ff543b':i<=speed/5?accent:'#8b97a5',1)
    });
    for(let i=0;i<=8;i++){
      let a=(i-4)*3*PI/16;
      label(i*50,71*sin(a),-71*cos(a)+4,12)
    }
    at(0,0,(speed/5-40)*3*PI/160,()=>path(accent,[-5,-52,0,-100,5,-52]));
    label(String(Math.round(speed)).padStart(3,'0'),-2,15,51,'white','italic 900');
    label('КМ/Ч',0,36,13,'#b1bccb');
    box(-22,49,44,28,accent,7);label(drive.gear===-1?'R':drive.gear||'N',0,70,20,ink,'900');
    label(clutch()?'СЦЕПЛ. ВЫЖАТО':drive.mode===2?'СЦЕПЛ.':'АВТОСЦ.',0,93,11,clutch()?'#55f9c4':'#c3d1db')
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
  gadgetPanel();cityHud();
  instruments(accent);
  c.lineCap='butt';c.lineJoin='miter'
}
const focus=screenCtx.createRadialGradient(640,360,245,640,360,740);
focus.addColorStop(0,'#00000000');focus.addColorStop(1,'#00112888');
let viewSpeed=0;
function render(){
  const zoom=1-.055*ramp(car.kit,0,1)-viewSpeed*.00104-.022*rig.plume;
  const tail=rig.open*(134+speed*.13)+(1-rig.open)*rig.plume*75;
  const cx=car.x+car.vx*.12-sin(car.a)*tail,cy=car.y+car.vy*.12+cos(car.a)*tail;
  const jitter=1.6*ramp(speed,180,295)+drive.grind*12;
  c.save();c.translate(640+jitter*sin(time*131)-rig.kick*sin(car.a),390+jitter*cos(time*155)+rig.kick*cos(car.a));c.scale(zoom,zoom);c.translate(-cx,-cy);
  for(let x=Math.floor((cx-662/zoom)/640)*640;x<cx+662/zoom;x+=640)
    for(let y=Math.floor((cy-412/zoom)/640)*640;y<cy+352/zoom;y+=640){
      let key=x+','+y;
      if(!tiles.has(key)){
        tiles.set(key,paintTile(x,y));
        if(tiles.size>40)tiles.delete(tiles.keys().next().value)
      }
      c.drawImage(tiles.get(key),x,y,640.5,640.5)
    }
  for(let m of marks)path('#15191eb0',m,6);
  for(let o of objects)if(!o.broken&&Math.abs(o.x-cx)<1230&&Math.abs(o.y-cy)<760)drawProp(o);
  streetScene(cx,cy);
  drawTaxi();
  for(let b of bits){
    c.globalAlpha=b.smoke?b.life*.7:Math.min(1,b.life*4);
    if(b.spark)path(b.color,[b.x,b.y,b.x-b.vx*.028,b.y-b.vy*.028],3);
    else dot(b.x,b.y,b.smoke?29-b.life*43:5,b.color)
  }
  navigation(zoom);
  c.restore();
  c.globalAlpha=ramp(speed,220,295);box(0,0,1280,720,focus);
  const wind=ramp(speed,105,260)*(rig.boost?1.55:1);
  if(wind)for(let i=0;i<85;i++){
    let a=i*2.4,r=.78+(time*(.8+speed*.006)+i*.77)% .5;
    let x=cos(a)*730,y=sin(a)*437;
    c.globalAlpha=wind*(.18+i%4*.09);
    path('white',[640+x*r,360+y*r,640+x*(r+.23),360+y*(r+.23)],i%3+1)
  }
  c.globalAlpha=1;hud();
  if(city.map){overview();return}
  if(city.photo>2.31)box(0,0,1280,720,"rgba(255,255,255,"+clamp((city.photo-2.31)*5,0,.92)+")")
}
let previous=performance.now(),accumulator=0;
function frame(now){
  accumulator+=Math.min(.1,(now-previous)/1000);previous=now;
  while(accumulator>=1/120){
    if(!settings&&!city.map){
      step(1/120);
      viewSpeed+=(speed-viewSpeed)*.075
    }
    accumulator-=1/120
  }
  mix();render();requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
