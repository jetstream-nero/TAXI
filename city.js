'use strict';
// Loaded before game.js. Shared drawing helpers become available at initCity().
const city={cash:0,ride:null,photo:0,flash:0,siren:false,notice:0,stars:0,
  impactAt:-10,hornAt:-10,sirenAt:-10,traffic:[],radars:[],cops:[],props:new Map()};
const jobs=[
  {name:'Бизнесмен в аэропорт',x:665,y:150,to:{x:650,y:-19600},limit:48,pay:480,goal:'Аэропорт • Терминал 1',line:'Мой рейс уже на табло!'},
  {name:'Генерал на парад',x:445,y:-20050,to:{x:2360,y:990},limit:55,pay:620,goal:'Площадь • Парад',line:'Живо! Полк уже построен!'},
  {name:'Итальянец с чемоданом',x:2435,y:1400,to:{x:1490,y:-3510},limit:45,pay:390,goal:'Ле-Панье • Без ударов',line:'Осторожно, там фарфор!'},
  {name:'Погоня за бандой',x:640,y:-3510,limit:60,pay:750,goal:'Обгони и перекрой полосу',line:'Красный седан! За ним!'}
];
function initCity(){
  blocks.push({x:910,y:-20420,w:2060,h:1150,i:2,j:-23,terminal:true});
  for(let i=blocks.length-1;i>=0;i--){
    let b=blocks[i];
    if(!b.terminal&&b.y< -18700&&b.x<3000){blocks.splice(i,1);continue}
    if(b.i===0||b.i===1){
      let x=b.i?1643:862;
      for(let k of [35,195,375])objects.push({x,y:b.y+k,type:'table'});
      for(let k of [110,285])objects.push({x:x+23,y:b.y+k,type:'shade'});
      if(!b.i)for(let k=0;k<3;k++)objects.push({x:x+65+k*41,y:b.y+435,type:'fish'})
    }
  }
  for(const o of objects){
    const row=Math.floor(o.y/300);
    if(!city.props.has(row))city.props.set(row,[]);
    city.props.get(row).push(o)
  }
  for(let [x,y] of [[782,-1550],[325,-4080],[789,-7650],[318,-13900],[780,-17500],[2560,500],[3915,-2500],[780,2060]]){
    city.radars.push({x,y,lane:x<850?550:x<3000?2360:4110,a:x<550?Math.PI:0,ready:0,police:true})
  }
  for(let j=-5;j<=4;j++)for(let dir of [-1,1]){
    let lane=90+j*900+dir*56;
    city.traffic.push({x:1800+Math.abs(j*375)+dir*540,lane,y:lane,dir,a:dir*Math.PI/2,
      cross:true,v:145,truck:j%3===0,paint:dir>0?'#64b5b4':'#c8943c',give:0})
  }
  for(let [x,w] of roads)for(let dir of [-1,1]){
    for(let i=0;i< (x===550?40:13);i++){
      const lane=x-dir*(x===550?40:w>300?54:w*.24);
      city.traffic.push({x:lane,lane,y:4250-i*915+(dir<0?-790:0),dir,a:dir>0?Math.PI:0,
        v:124+(x%43),truck:i%4===2,paint:['#32a699','#ffd369','#86abc8','#785877','#e78243'][i%5],give:0})
    }
  }
}
function districtName(){
  if(car.y< -18600)return 'AÉROPORT';
  if(inTunnel(car))return 'TUNNEL';
  if(car.y< -4600&&car.x<1400)return 'CÔTE BLEUE';
  return car.x<1100?'VIEUX-PORT':car.x<2800?'LE PANIER':'MARSEILLE'
}
function inTunnel(p){return p.x<850&&p.y< -9550&&p.y> -11950}
function districtArt(X,Y){
  if(X<245&&Y> -5400){
    for(let y=Math.floor(Y/700)*700-245;y<Y+710;y+=700){
      box(-285,y+7,520,49,'#17465877');
      for(let k=0;k<13;k++){
        box(195-k*40,y,39,42,'#eaddbe');box(195-k*40,y+35,39,7,'#ad987c');
        if(k%2===0)dot(211-k*40,y+10,5,ink)
      }
    }
  }
  if(X<1600&&X+640>1380&&Y> -5000){
    for(let row=0;row<40;row++)for(let k=0;k<9;k++)
      box(1386+k*24+row%2*8,Y+row*16,23,15,row%3?'#928a84':'#998e83',3);
    for(let x of [1416,1466,1514,1564]){
      box(x-3,Y,8,640,'#393c44');box(x,Y,3,640,'#c7cbd0')
    }
  }
  if(X<2450&&Y> -5400){
    for(let j=-5;j<=5;j++){
      const y=j*900+90;
      if(y<Y-810||y>Y+640)continue;
      // Enamel street plates, striped shop canopies and small roof gardens.
      for(let x of [1005,1720]){
        const plate=x===1005?'QUAI DU PORT':'LE PANIER';
        box(x,y+156,205,44,'#faf1d2',6);
        box(x+3,y+159,199,38,'#175881',5);
        label(plate,x+102,y+185,19);
        for(let k=0;k<12;k++)box(x+30+k*15,y+663,15,51,k%2?'#fff5d5':x===1005?'#167d94':'#e36634');
        box(x+30,y+710,180,8,shade);
        if(j%2===0){
          box(x+93,y+309,119,150,'#fff4d9',5);
          box(x+100,y+316,105,136,'#dbb88e');
          for(let k=0;k<4;k++){
            const px=x+126+(k%2)*49,py=y+345+Math.floor(k/2)*67;
            dot(px+6,py+6,23,shade);dot(px,py,22,'#30734c');dot(px-5,py-5,15,'#68a742');
            for(let u=0;u<4;u++)dot(px+cos(u*2)*13,py+sin(u*2)*12,4,'#ffa733')
          }
        }
      }
    }
  }
  if(X<1400&&Y< -4600){
    const y=Math.min(-4600,Y+640),start=Math.max(Y,-18650);
    if(y>start){
      box(766,start,615,y-start,'#93b556');box(803,start,534,y-start,'#739644');
      for(let k=0;k<8;k++){
        let h=Y+k*80;
        if(h<start||h>=y)continue;
        for(let x of [318,765]){
          box(x,h,17,78,'#acb8bb');box(x,h,5,78,'#f8f6df');box(x,h,17,10,'#ed573f')
        }
        for(let x of [880,1060,1250]){
          dot(x+10,h+9,41,shade);dot(x,h,38,'#397052');dot(x-7,h-8,29,'#548940');dot(x-16,h-15,16,'#82ad4b')
        }
      }
    }
    for(let h of [-5050,-8800,-12800,-16800]){
      box(797,h,360,83,'#fff',8);box(801,h+4,352,75,'#1757a3',6);
      label('↑   A55   •   MARIGNANE',977,h+34,22);
      label('AÉROPORT   MRS',977,h+63,19)
    }
    box(258,-11950,602,2400,'#101929');
    for(let x of [340,550,760]){
      box(x,-11950,4,2400,'#a4a995');
      for(let i=-11950;i< -9550;i+=80){
        if(x!==550){
          box(x-15,i,30,44,'#ffa64c36',6);box(x-5,i,10,39,'#ffec9f',4)
        }else for(let s of [-1,1])box(x+s*103,i,4,42,'#aeb4ac')
      }
    }
    for(let y of [-11950,-9550]){
      box(260,y-18,600,36,'#37495d');label('TUNNEL   •   CÔTE BLEUE',550,y+7,20)
    }
  }
  if(Y< -18600&&X<3070){
    box(910,-20420,2060,1150,'#304965');
    for(let x=925;x<2950;x+=65)box(x,-20400,57,1100,'#9cc7d6');
    box(882,-19786,1950,155,'#0b427d',9);
    label('АЭРОПОРТ МАРСЕЛЬ-ПРОВАНС',900,-19730,25,'white','900','left');
    label('MARSEILLE PROVENCE   •   T1',900,-19676,21,yellow,'bold','left');
    for(let y of [-20110,-19450])at(1120,y,Math.PI/2,()=>{
      path('white',[0,-146,14,-109,16,-24,133,44,132,67,15,20,10,98,51,127,51,138,0,124,-51,138,-51,127,-10,98,-15,20,-132,67,-133,44,-16,-24,-14,-109]);
      box(-9,55,18,65,'#225cad',7);box(-10,-102,20,12,ink,4)
    })
  }
}
function drawProp(o){
  if(o.type==='table')return cafe(o.x,o.y);
  if(o.type==='shade')return parasol(o.x,o.y);
  if(o.type==='fish'){
    box(o.x-19,o.y-18,38,36,'#935329');box(o.x-16,o.y-15,32,30,'#d7f0f8');
    for(let dy of [-9,1,10])at(o.x,o.y+dy,0,()=>{
      path('#377897',[-14,-4,-7,0,4,-4,14,0,4,4,-7,1,-14,4]);dot(8,-1,1,ink)
    })
  }else prop(o)
}
function smash(x,y){
  const n=Math.floor(y/300);
  for(let j=n-1;j<=n+1;j++)for(let o of city.props.get(j)||[]){
    if(o.broken||hypot(o.x-x,o.y-y)>(o.type==='shade'?79:o.type==='table'?66:51))continue;
    o.broken=true;
    const colors=o.type==='fish'?['#caeeff','#28708e','#908067']:o.type==='table'?['#a65224','#edb867','white']:
      o.fruit?['#ffac1d','#b46228','#ed4123','#96bf32']:['#ff5324','white'];
    for(let i=0;i<(o.type?30:15);i++)emit(o.x,o.y,colors[i%colors.length]);
    if(o.type)effect('crash')
  }
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function impact(){
  if(time-city.impactAt<.85)return;
  city.impactAt=time;effect('crash');
  const r=city.ride;
  if(r){
    r.hits++;
    if(r.id===2)r.left-=4
  }
}
function target(){
  if(city.ride)return city.ride.dest;
  return jobs.reduce((a,b)=>distance(car,a)<distance(car,b)?a:b)
}
function finish(success){
  const r=city.ride;
  city.stars=success?clamp(5-Math.floor((1-r.left/r.job.limit)*2)-r.hits-(r.id===1&&r.fast<8?2:0),1,5):0;
  const earnings=Math.round(r.job.pay*(.5+.1*city.stars));
  if(success)city.cash+=earnings;
  city.message=success?'Заказ выполнен   +'+earnings+' €':'Время вышло!';
  city.notice=4;city.ride=null
}
function orders(dt){
  const r=city.ride;
  if(!r){
    const job=target();
    if(city.notice<=0&&distance(job,car)<105&&speed<9){
      city.ride={job,id:jobs.indexOf(job),dest:job.to||{x:608,y:job.y-910,a:0,band:true,paint:'#e3202c'},
        left:job.limit,hits:0,fast:0};
    }
    return
  }
  r.left-=dt;
  if(speed>185)r.fast+=dt;
  if(r.left<=0)return finish(false);
  if(r.id===3){
    const b=r.dest;
    b.y-=cos(b.a)*dt*525;
    if(b.y< -20200||b.y> -3400){
      b.y=clamp(b.y,-20200,-3400);
      b.a=b.a?0:Math.PI;b.x=b.a?490:608
    }
    const lead=(b.y-car.y)*cos(b.a);
    if(lead>0&&lead<240&&Math.abs(car.x-b.x)<88&&cos(car.a-b.a)>.45)return finish(true)
  }else if(distance(car,r.dest)<130&&speed<12)finish(true)
}
function trafficStep(dt){
  for(const v of city.traffic){
    if(v.cross){
      if(v.give<=0)v.x+=v.v*v.dir*dt;
      if(v.x>5050)v.x=450;
      if(v.x<450)v.x=5050;
      if((car.race||city.flash>0||city.siren)&&distance(v,car)<500&&(car.x-v.x)*v.dir>160)v.give=.5;
    }else v.y+=v.v*v.dir*dt;
    const north=v.lane<850?-20500:-4580;
    if(v.y>4400)v.y=north;
    if(v.y<north)v.y=4400;
    const d=distance(car,v);
    if(!v.cross&&d<760&&Math.abs(car.x-v.x)<175&&(city.flash>0||city.siren||car.race))v.give=2.2;
    v.give-=dt;
    if(!v.cross)v.x+=(v.lane-(v.give>0?v.dir*(v.lane<850?150:60):0)-v.x)*dt*9;
    if(d<220&&time-city.hornAt>1.8){city.hornAt=time;effect('horn')}
    if(d<(v.cross?100:125)&&(v.cross||Math.abs(v.x-car.x)<62)&&time-city.impactAt>.85){
      if(Math.abs(car.vy-(v.cross?0:v.dir*v.v))>205||Math.abs(car.vx)>180)impact();
      car.vx*=.82;car.vy*=.82;v.give=1.6;
      v.x+=v.x>car.x?42:-42
    }
  }
}
function wreck(p){
  if(p.dead)return;
  p.dead=2.4;effect('crash');smash(p.x,p.y);
  for(let i=0;i<34;i++)emit(p.x,p.y,['#ffb93d','#465162','#e5e9f4'][i%3])
}
function pursuit(dt){
  for(let radar of city.radars){
    if(time<radar.ready||speed<=120||Math.abs(car.x-radar.lane)>230||Math.abs(car.y-radar.y)>64)continue;
    radar.ready=time+20;city.photo=2.5;city.record=Math.round(speed);
    for(let i=0;i<2;i++){
      city.cops.push({x:radar.lane+(i?63:-63),y:radar.y+(car.vy<0?1:-1)*(260+i*190),
        a:Math.atan2(car.vx,-car.vy),v:350,police:true,life:27})
    }
  }
  for(const p of city.cops){
    p.life-=dt;
    if(p.dead){p.dead-=dt;p.a+=dt*2;if(p.dead<=0)p.life=0;continue}
    const d=distance(p,car);
    if(d>3200){p.life=0;continue}
    const delta=Math.atan2(car.x-p.x,-(car.y-p.y))-p.a;
    const turn=Math.atan2(sin(delta),cos(delta));
    p.a+=clamp(turn,-dt*1.65,dt*1.65);
    p.v+=clamp((d<270?390:910)-p.v,-220*dt,305*dt);
    p.x+=sin(p.a)*p.v*dt;p.y-=cos(p.a)*p.v*dt;
    if(d<123&&time-city.impactAt>.85){
      impact();car.vx*=.74;car.vy*=.74;wreck(p)
    }
    if(p.x<270||p.x>5120||blocks.some(b=>p.y>b.y-34&&p.y<b.y+b.h+34&&p.x>b.x-34&&p.x<b.x+b.w+34))wreck(p);
    for(let q of city.cops)if(p!==q&&!q.dead&&distance(p,q)<95){wreck(p);wreck(q)}
    const row=Math.floor(p.y/300);
    for(let o of city.props.get(row)||[])if(!o.broken&&(o.fruit||o.type)&&distance(p,o)<68){
      smash(o.x,o.y);wreck(p);break
    }
  }
  city.cops=city.cops.filter(p=>p.life>0);
  if((city.siren||city.cops.some(p=>!p.dead&&distance(p,car)<1350))&&time-city.sirenAt>.48){
    city.sirenAt=time;effect('siren')
  }
}
function cityStep(dt){
  for(let key of ['notice','flash','photo'])city[key]=Math.max(0,city[key]-dt);
  if(car.y< -4650&&car.y> -18600&&car.x<920){
    const x=clamp(car.x,373,727);
    if(x!==car.x){
      if(Math.abs(car.vx)>245)impact();
      car.x=x;car.vx*=-.28
    }
  }
  trafficStep(dt);pursuit(dt);orders(dt)
}
function vehicle(v){
  at(v.x,v.y,v.a,()=>{
    const paint=v.police?'#f6fbff':v.paint;
    const length=v.truck?170:138;
    box(-25,-60,71,length,shade,14);box(-34,-70,68,length,ink,13);
    box(-32,-68,64,length-5,paint,11);
    for(let x of [-27,13]){
      box(x,-66,14,6,'#fff5b4',3);box(x,length-81,14,7,'#ed4c42',2)
    }
    box(-28,-41,56,86,'#132439',10);
    box(-25,-38,50,20,'#47667e',6);box(-24,-15,48,42,paint,5);
    if(v.truck){
      box(-36,-9,72,108,'#e4ded1',3);
      for(let x=-30;x<34;x+=9)box(x,-7,4,102,'#c7c2bb')
    }
    if(v.police){
      box(-32,-10,64,23,'#254588');label('POLICE',0,6,13);
      box(-24,-23,48,11,ink);
      for(let x of [-22,2]){
        c.shadowBlur=18;c.shadowColor=x<0?'#29afff':'#ff3434';
        box(x,-22,20,9,(sin(time*24)>0)===(x<0)?'white':c.shadowColor,2)
      }
    }
  })
}
function marker(o,pickup){
  const color=pickup?yellow:'#50ffc9';
  at(o.x,o.y,0,()=>{
    dot(0,0,102,color+'32');
    c.strokeStyle=color;c.lineWidth=5;c.setLineDash([22,9]);c.lineDashOffset=-time*30;
    c.beginPath();c.arc(0,0,99,0,TAU);c.stroke();c.setLineDash([]);
    if(pickup){
      dot(39,12,16,shade);box(21,-10,34,24,'#1d5489',10);dot(38,-6,12,'#ffc091');dot(38,-10,10,'#583b36');
      box(61,1,18,24,'#91522c',4)
    }
    const side=pickup?1:-1;
    box(side*193-94,-18,188,36,ink,10);
    label(pickup?'Новый клиент':'Высадка',side*193,6,18,color)
  })
}
function streetScene(cx,cy){
  const visible=o=>Math.abs(o.x-cx)<1300&&Math.abs(o.y-cy)<850;
  for(let v of city.traffic)if(visible(v))vehicle(v);
  for(let v of city.radars)if(visible(v)&&time>=v.ready){
    vehicle(v);dot(v.x,v.y-105,28,'#ee3635');dot(v.x,v.y-105,23,'white');label('120',v.x,v.y-98,21,ink)
  }
  for(let p of city.cops)if(visible(p))vehicle(p);
  if(!city.ride){
    for(let o of jobs)if(visible(o))marker(o,true)
  }else if(city.ride.id===3)vehicle(city.ride.dest);
  else marker(city.ride.dest,false);
  if(inTunnel(car)||city.flash>0||city.siren)at(car.x,car.y,car.a,()=>{
    for(let x of [-23,23]){
      const light=c.createLinearGradient(0,-80,0,-420);
      light.addColorStop(0,city.flash>0&&sin(time*20)>0?'#ffffeee0':'#fff7b677');
      light.addColorStop(1,'#ffffee00');
      path(light,[x-9,-80,x-128,-420,x+128,-420,x+9,-80])
    }
  })
}
function navigation(zoom){
  const dest=target();
  if(distance(car,dest)<115)return;
  let x=dest.x,y=dest.y;
  // Follow an avenue to a cross street, then turn toward the destination.
  if(Math.abs(x-car.x)>260&&!dest.band){
    const row=clamp(Math.round((dest.y-90)/900),-5,4)*900+90;
    const avenue=roads.reduce((a,b)=>Math.abs(a[0]-car.x)<Math.abs(b[0]-car.x)?a:b)[0];
    if(Math.abs(car.y-row)>180){x=avenue;y=row}
    else y=row
  }
  const a=Math.atan2(x-car.x,car.y-y);
  at(car.x,car.y,a,()=>{
    c.scale(1/zoom,1/zoom);
    c.translate(0,-(108*zoom+23));
    path(ink,[-26,14,0,-21,26,14,0,4]);path(city.ride?'#55ffca':yellow,[-19,9,0,-16,19,9,0,0])
  })
}
function radarDots(scale){
  for(let o of [...(city.ride?[city.ride.dest]:jobs),...city.cops]){
    const f=Math.min(scale,77/Math.max(1,distance(o,car)));
    dot((o.x-car.x)*f,(o.y-car.y)*f,5,o.police?'#ff3e49':city.ride?'#13ffc4':yellow)
  }
}
function portrait(id,panic){
  const skin='#f8b58c',coat=['#284b7b','#587444','#c64435','#395a72'][id];
  dot(0,0,45,'#93cee3');c.clip();
  box(-37,23,74,45,coat,16);path('white',[-15,24,0,45,15,24]);box(-4,27,8,15,coat);
  box(-26,-30,52,59,skin,19);
  for(let s of [-1,1]){
    dot(s*25,1,6,skin);dot(s*10,-3,panic?8:6,'white');dot(s*10,-3,3,ink);
    path(ink,[s*4,-12,s*17,panic?-17:-15],3)
  }
  path(id===1?'#dadada':'#42302e',[-26,-5,-31,-30,-16,-39,19,-37,29,-24,24,-7,16,-24,-17,-19]);
  if(id===1||id===3){
    box(-30,-36,60,15,coat,6);box(-27,-23,54,6,ink,3);dot(0,-29,5,yellow)
  }
  if(id===0)for(let x of [-20,1]){c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(x,-10,19,14)}
  dot(0,15,panic?10:4,'#602432');if(panic)box(-6,7,12,4,'white');
  if(id===2||id===1)path('#5d3828',[-16,11,-6,5,6,5,16,11,0,9]);
  if(panic&&id===2){
    path('#cf904a',[-17,6,17,6,22,47,-22,47]);box(-19,7,38,5,'#ffc980');dot(-16,24,9,skin)
  }else if(panic){
    box(28,-30,9,56,'#384351',4);dot(30,0,10,skin);box(23,-5,13,3,'#ca8060')
  }
}
function cameraCard(){
  at(33,259,-.046,()=>{
    box(4,6,244,171,shade,5);box(0,0,244,171,'#fff6df',5);
    box(8,8,228,108,'#67727a');box(28,8,6,108,'#ddd');box(209,8,6,108,'#ddd');
    box(47,20,150,96,'#e1e4e6',23);box(57,36,130,54,'#2a3845',12);
    box(99,14,46,22,'white',4);label('TAXI',122,30,15,ink);
    at(96,65,0,()=>{c.scale(.54,.54);portrait(0,true)});
    dot(152,63,18,'#edbb8f');box(133,55,38,10,ink,4);dot(152,71,5,ink);
    for(let y=10;y<116;y+=4)box(8,y,228,1,'#02122444');
    label('Скорость: '+city.record+' км/ч!',122,137,19,ink,'900');
    label('Жибер в ярости!',122,158,16,'#bd3621')
  })
}
function cityHud(){
  const panel='#091422ef',r=city.ride,goal=target(),panic=car.race&&speed>175;
  const meters=Math.round(distance(car,goal)/12.96);
  box(268,24,115,66,panel,12);label('КАССА',325,47,12,'#b3c3cf');label(city.cash+' €',325,76,23,yellow);
  if(r){
    box(407,24,460,66,panel,12);
    label(r.job.name,428,51,19,yellow,'900','left');
    const brakeNow=r.id!==3&&meters<speed*speed/570+speed*.09+8;
    label((brakeNow?'Тормози до остановки':r.job.goal)+'   •   '+meters+' м',428,75,15,'white','bold','left');
    label(Math.ceil(r.left)+' с',812,67,28,r.left<12?'#ff6048':'white','900');
    box(24,103,351,113,panel,15);
    at(82,159,panic?.08*sin(time*20):.025*sin(time*3),()=>portrait(r.id,panic));
    const lines=[
      ['Рейс через минуту!','Жми, пока не взлетели!'],
      ['Включай турбо!','Мне нужен рекорд!'],
      ['Мамма миа, полегче!','Чемодан не урони!'],
      ['Выйди перед ним!','Перекрой ему полосу!']
    ];
    let speech=panic?['А-А-А-А!','Я хочу жить!']:lines[r.id];
    if(time-city.impactAt<1.6)speech=r.id===2?['Мой фарфор!','−4 секунды!']:['Ой!','Аккуратнее!'];
    else if(r.left<10&&!panic)speech=['Быстрее!','Время на исходе!'];
    else if(!panic&&Math.floor(time/4)%2===0)speech=[r.job.line,r.id===1?'Турбо: '+Math.min(8,Math.floor(r.fast))+' / 8 с':''];
    box(140,126,222,66,'#fff5dc',12);path('#fff5dc',[129,155,145,145,145,165]);
    speech.forEach((s,i)=>label(s,251,153+i*22,15,ink))
  }else if(city.notice>0){
    box(427,24,426,73,panel,13);label(city.message,640,54,21,yellow);
    if(city.stars)for(let i=0;i<5;i++){
      const points=[];
      for(let k=0;k<10;k++)points.push(580+i*30+sin(k*PI/5)*(k%2?5:12),75-cos(k*PI/5)*(k%2?5:12));
      path(i<city.stars?yellow:'#556476',points)
    }
  }else{
    box(425,24,430,66,panel,12);
    label(goal.name,640,52,20,yellow,'900');
    label('Остановись в жёлтом круге   •   '+meters+' м',640,76,15)
  }
  box(24,452,226,32,panel,9);
  label('F  Фары    H  Сирена'+(city.siren?'  ВКЛ':''),137,473,14,city.siren?yellow:'white');
  if(city.photo>0)cameraCard();
  if(city.cops.some(p=>!p.dead)){
    box(884,24,188,47,sin(time*10)>0?'#ab2a32':'#185099',10);label('ПОЛИЦИЯ',978,54,18)
  }
}
