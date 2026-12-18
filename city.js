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
  extendCity();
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
    for(let i=0;i<(x===550?26:9);i++){
      const lane=x-dir*(x===550?40:w>300?54:w*.24);
      city.traffic.push({x:lane,lane,y:4250-i*915+(dir<0?-790:0),dir,a:dir>0?Math.PI:0,
        room:w/2-24-Math.abs(x-lane),v:116+(x%43)+i%3*13,truck:i%4===2,paint:['#32a699','#ffd369','#86abc8','#785877','#e78243'][i%5],give:0})
    }
  }
  city.traffic.forEach((v,i)=>Object.assign(v,{base:v.a,cruise:v.v,desired:v.v,goal:v.lane,
    room:v.room||32,next:i%12/120,change:0,spinTime:0}))
}
function districtName(){
  if(car.y>=4500)return car.x<980?'PRADO':car.x>3430?'MASSIFS':car.x<1660?'CORNICHE':'LA GARDE';
  if(onSteps(car))return 'ESCALIERS';
  if(car.x<850&&car.y< -5100&&car.y> -8500)return 'VIADUC';
  if(car.y< -18600)return 'AÉROPORT';
  if(inTunnel(car))return 'TUNNEL';
  if(car.y< -4600&&car.x<1400)return 'CÔTE BLEUE';
  return car.x<1100?'VIEUX-PORT':car.x<2800?'LE PANIER':'MARSEILLE'
}
function inTunnel(p){return p.x<850&&p.y< -9550&&p.y> -11950}
function districtArt(X,Y){
  if(X<1100&&Y> -5400&&Y<4500){
    for(let j=-5;j<=4;j++)placeSign(966,j*900+735,'MARCHÉ AUX POISSONS',248)
  }
  if(X<245&&Y> -5400&&Y<4500){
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
  rig.kick=13;city.impactAt=time;effect('crash');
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
    if(!rig.air&&city.notice<=0&&distance(job,car)<105&&speed<9){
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
    if(!rig.air&&lead>0&&lead<240&&Math.abs(car.x-b.x)<88&&cos(car.a-b.a)>.45)return finish(true)
  }else if(!rig.air&&distance(car,r.dest)<130&&speed<12)finish(true)
}
// Plan in lane coordinates. Only decisions run at 10 Hz; motion stays at 120 Hz.
function plan(v){
  const axis=v.cross?'x':'y',side=v.cross?'y':'x',dir=v.dir;
  const ahead=o=>(o[axis]-v[axis])*dir;
  const edge=v.cross?dir:-dir;
  const lateral=o=>Math.abs(o[side]-v[side]);
  const dist=ahead(car);
  let desired=v.cruise,offset=0;
  if(v.cross){
    for(let [x] of roads){
      const gap=(x-v.x)*dir;
      if(gap>90&&gap<320)desired*=.67
    }
  }else if(v.y> -4660){
    const gap=((90-v.y)*dir%900+900)%900;
    if(gap>100&&gap<330)desired*=.64
  }
  const alert=city.siren||city.flash>0||car.race;
  if(alert&&dist<120&&dist> -970&&lateral(car)<240&&!rig.air)v.give=1.6;
  let blocked=Infinity,clear=true;
  const shift=Math.min(104,v.room);
  function obstacle(o){
    const d=ahead(o);
    if(d>0&&d<490&&lateral(o)<70)blocked=Math.min(blocked,d);
    if(d> -200&&d<460&&Math.abs(o[side]-v.lane-edge*shift)<70)clear=false
  }
  if(!rig.air){
    obstacle(car);
    if(dist>0&&dist<310&&lateral(car)<70&&speed<15)desired=0
  }
  for(let q of city.traffic){
    if(q===v||Math.abs(q.x-v.x)>600||Math.abs(q.y-v.y)>600)continue;
    obstacle(q);
    if(v.cross&&!q.cross&&ahead(q)>126&&ahead(q)<280&&lateral(q)<208)desired=0
  }
  for(let p of city.cops)obstacle(p);
  for(let p of city.radars)if(p.ready<=time)obstacle(p);
  const row=Math.floor(v.y/300);
  for(let i=row-2;i<=row+2;i++)for(let o of city.props.get(i)||[])if(!o.broken)obstacle(o);
  if(blocked<440){
    if(clear&&shift>=85)v.change=2.7;
    else desired=Math.min(desired,Math.max(0,(blocked-168)*.74))
  }
  if(v.change>0&&clear)offset=shift;
  if(v.give>0){
    // Leave the outer lane free when the taxi is already hugging the kerb.
    offset=(car[side]-v.lane)*edge>58?0:v.room;
    desired*=.73
  }
  if(v.cross&&alert&&dist>145&&dist<450&&lateral(car)<585)desired=0;
  v.goal=v.lane+offset*edge;
  if(!v.cross&&v.lane<850&&v.y< -6110&&v.y> -7770)v.goal=v.dir===1?585:741;
  v.desired=desired
}
function collideVehicle(v){
  if(v.spinTime>0||rig.air||distance(car,v)>196)return;
  for(let a of [-54,0,54])for(let b of [-39,0,v.truck?58:39]){
    const dx=v.x+sin(v.a)*b-car.x-sin(car.a)*a,dy=v.y-cos(v.a)*b-car.y+cos(car.a)*a;
    const d=hypot(dx,dy);
    if(d>=67)continue;
    const nx=d?dx/d:1,ny=d?dy/d:0;
    const vx=car.vx-sin(v.a)*v.v,vy=car.vy+cos(v.a)*v.v;
    const impulse=clamp((vx*nx+vy*ny)*.67,85,730);
    const mass=v.truck?1.4:1;
    v.x+=nx*(69-d);v.y+=ny*(69-d);
    v.dx=(nx*impulse+vx*.29)/mass;v.dy=(ny*impulse+vy*.29)/mass;
    v.spinTime=1.25;v.spin=clamp((vy*nx-vx*ny)*.011,-6,6);
    const transfer=speed<5&&impulse<150?0:.65;
    car.vx-=nx*impulse*transfer;car.vy-=ny*impulse*transfer;
    v.v*=.35;
    if(impulse>140)impact();else effect('crash');
    for(let k=0;k<23;k++){
      emit(car.x+sin(car.a)*a+nx*34,car.y-cos(car.a)*a+ny*34,k%2?'#ff9b12':'#fff79d');
      const p=bits[bits.length-1];p.spark=true;p.life=.18+Math.random()*.32;p.vx*=2;p.vy*=2
    }
    return
  }
}
function trafficStep(dt){
  for(const v of city.traffic){
    const axis=v.cross?'x':'y',side=v.cross?'y':'x';
    v.give-=dt;v.change-=dt;v.next-=dt;
    if(v.spinTime>0){
      v.spinTime-=dt;v.a+=v.spin*dt;
      v.x+=v.dx*dt;v.y+=v.dy*dt;
      v.dx*=1-dt*3;v.dy*=1-dt*3;v.spin*=1-dt*2;
      if(v.spinTime<=0)v.next=0;
      continue
    }
    if(v.next<=0){plan(v);v.next=.1}
    v.v+=clamp(v.desired-v.v,-320*dt,116*dt);
    const move=clamp((v.goal-v[side])*5,-238,238);
    v[side]+=move*dt;v[axis]+=v.dir*v.v*dt;
    const heading=v.base+(v.cross?v.dir:-v.dir)*clamp(move*.0013,-.28,.28);
    v.a+=Math.atan2(sin(heading-v.a),cos(heading-v.a))*dt*8;
    const min=v.cross?430:v.lane<850?-20500:-4580,max=v.cross?5040:4400;
    if(v[axis]>max||v[axis]<min)v[axis]=v.dir>0?min:max;
    if(distance(car,v)<218&&time-city.hornAt>1.8&&!rig.air){city.hornAt=time;effect('horn')}
    collideVehicle(v)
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
    if(!rig.air&&d<123&&time-city.impactAt>.85){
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
  if(!rig.air&&car.y< -6750&&car.y> -7410&&car.x<584){
    if(car.y> -7080){car.y=-6749;car.vy=Math.abs(car.vy)*.18}
    else {car.y=-7411;car.vy=-Math.abs(car.vy)*.18}
    rig.kick=6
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
  at(33,230,-.046,()=>{
    c.scale(.72,.72);box(4,6,244,171,shade,5);box(0,0,244,171,'#fff6df',5);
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
  label('F Фары   H Сирена   M Карта',137,473,13,city.siren?yellow:'white');
  if(city.photo>0)cameraCard();
  if(city.cops.some(p=>!p.dead)){
    box(884,24,188,47,sin(time*10)>0?'#ab2a32':'#185099',10);label('ПОЛИЦИЯ',978,54,18)
  }
}

// The same centre lines drive the artwork, navigation and tyre surfaces.
const alley=y=>1915+84*Math.sin(y/145);
const hillRoad=y=>2340+700*Math.sin((y-4500)/287);
const mountain=y=>4090+440*Math.sin((y-4500)/336);
const stairs=[-1260,-360,540,1440];
const jumps=[
  {x:449,y:-6520,w:185,h:138,min:119,duration:1.55,angle:0},
  {x:4100,y:2670,w:265,h:165,min:86,duration:1.18,angle:Math.PI},
  {x:1480,y:5940,w:206,h:135,min:90,duration:1.38,angle:Math.PI}
];
function launchPad(p){
  if(onSteps(p)&&Math.abs(p.x-1900)<62)return {duration:.68,min:53};
  return jumps.find(j=>Math.abs(p.x-j.x)<j.w/2&&Math.abs(p.y-j.y)<j.h/2&&Math.cos(p.a-j.angle)>.48)
}
function onSteps(p){
  return p.x>1600&&p.x<2200&&stairs.some(y=>Math.abs(y-p.y)<82)
}
function terrain(p){
  if(onSteps(p))return 'steps';
  if(p.y<4500)return 'road';
  if(p.x>3440&&p.y>4820)return p.y>8180?'snow':'mud';
  if(p.x<880)return 'sand';
  if(p.y>5200&&p.y<8270&&p.x>1640&&Math.abs(p.x-hillRoad(p.y))>140)return 'mud';
  return 'road'
}
function extendCity(){
  for(let i=blocks.length-1;i>=0;i--){
    const b=blocks[i];
    if(b.y>4430||b.i===1&&b.j>=-2&&b.j<=1)blocks.splice(i,1)
  }
  for(const y of stairs){
    for(let d=-240;d<240;d+=40){
      if(d>=-80&&d<80)continue;
      const x=alley(y+d+20);
      blocks.push({x:1690,y:y+d,w:x-1772,h:40,special:true},
        {x:x+82,y:y+d,w:2048-x,h:40,special:true})
    }
  }
  blocks.push({x:2090,y:8610,w:438,h:616,special:true})
}
function ribbon(X,Y,curve,lo,hi,layers){
  const first=Math.max(lo,Math.floor((Y-200)/10)*10),end=Math.min(hi,Y+850);
  if(first>=end)return;
  c.save();c.lineJoin='round';
  for(let [width,color,dash] of layers){
    c.beginPath();c.setLineDash(dash?[29,32]:[]);
    for(let y=first;y<=end;y+=10)c.lineTo(curve(y),y);
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  c.restore()
}
function placeSign(x,y,name,w=226){
  box(x-w/2,y-22,w,44,'#e6f4f3',6);box(x-w/2+3,y-19,w-6,38,'#0c5386',5);
  label(name,x,y+6,17)
}
function panier(X,Y){
  if(X>2230||X+640<1540||Y>1950||Y+640< -1690)return;
  ribbon(X,Y,alley,-1700,1940,[[175,'#ebe1ce'],[145,'#89786a']]);
  for(let y=Math.max(-1696,Y);y<Math.min(1940,Y+640);y+=16){
    for(let i=-3;i<3;i++)box(alley(y)+i*21+(y%32?6:0),y,20,15,i%2?'#b7a89c':'#b0a093',3)
  }
  for(const y of stairs){
    for(let k=0;k<30;k++){
      const x=1598+20*k;
      box(x,y-78,20,156,'#897a6a');box(x,y-78,15,156,'#e5d4b8');box(x,y-78,4,156,'#fff6dc')
    }
    for(let s of [-1,1]){
      box(1598,y+s*75,600,7,'#59493c');
      for(let d=0;d<148;d+=8){
        const h=y+s*(90+d),x=alley(h);
        for(let [left,w] of [[1690,x-1772],[x+82,2048-x]]){
          box(left,h,w,8,s<0?'#d27850':'#b94e39');box(left,h,w,2,'#f8ab76');
          for(let k=3;k<w;k+=12)box(left+k,h,2,8,'#82362366')
        }
      }
      const h=y+s*143,x=alley(h);
      path('#493732',[x-97,h-20,x,h+3,x+97,h-20],2);
      for(let i=-3;i<=3;i++)at(x+i*23,h+2-Math.abs(i)*5,i*.06,()=>{
        path(['#fff9e2','#289ab8','#ffbc32','#f3eee1','#dd5854','#eceeff','#84c482'][i+3],
          [-6,0,-12,4,-10,11,-7,9,-7,25,7,25,7,9,10,11,12,4,6,0]);
        box(-6,-3,2,6,'#604633')
      })
    }
  }
  placeSign(1890,1850,'LE PANIER  •  ↑')
}
function basilica(){
  at(2310,8920,0,()=>{
    dot(0,0,550,'#546a37');dot(0,0,480,'#8e9b64');
    for(let i=0;i<32;i++)at(0,0,i*PI/16,()=>{
      box(-41,412,82,28,'#e7d8b2');dot(0,425,6,ink)
    });
    box(-298,-378,596,762,'#dcc6a0',80);
    box(-180,-268,443,602,'#58423677',70);
    for(let [x,y,w,h] of [[-148,-305,296,610],[-218,-95,436,206]]){
      box(x,y,w,h,'#603e30',12);
      for(let i=0;i<h-10;i+=16)box(x+6,y+i+5,w-12,15,i%32?'#f7e3c2':'#9e5746')
    }
    box(-117,-271,234,558,'#bc6843');
    for(let i=-100;i<110;i+=19)box(i,-269,5,542,'#843b33');
    for(let y of [-187,0,190]){
      dot(8,y+12,101,shade);dot(0,y,96,'#fff2cd');dot(0,y,85,'#277c7c');
      for(let i=0;i<16;i++)at(0,y,i*PI/8,()=>path('#65a397',[0,0,-8,-83,9,-83]));
      dot(0,y,33,'#f1b948');dot(-7,y-7,20,'#ffe389')
    }
    box(-6,-238,12,103,'#ffec93');box(-30,-213,60,10,'#ffec93');
    placeSign(0,-389,'NOTRE-DAME DE LA GARDE',310);
    placeSign(0,378,'BELVÉDÈRE   •   149 m')
  })
}
function south(X,Y){
  if(Y+640<4500)return;
  c.save();c.beginPath();c.rect(230,4500,5100,7400);c.clip();
  box(230,4500,5100,7400,'#94a967');
  box(230,4500,738,7400,'#f4cd78');
  box(3430,4500,1800,7400,'#8b765d');
  box(3430,8180,1800,3620,'#c7dee5');
  for(let k=0;k<660;k++){
    const x=X+rand()*640,y=Y+rand()*640;
    dot(x,y,rand()*(x>3440?9:3),k%2?'#fffee52b':'#403a2725')
  }
  for(let y=Math.floor(Y/200)*200-200;y<Y+920;y+=200){
    for(let x of [288,845])palmSprite(x,y);
    for(let i=0;i<4;i++)at(434+i%2*190,y+(i>>1)*89,.18,()=>{
      box(0,0,31,66,i%2?'#14a3be':'#e6653b',5);
      box(0,12,31,5,'#fff1c4');box(0,52,31,5,'#fff1c4')
    });
    for(let x of [3500,4680,4910])at(x,y,0,()=>{
      path('#584f4d',[-89,42,0,-92,91,42]);path('#74665f',[-89,42,0,-92,17,42]);
      path('#f7ffff',[-41,-31,0,-92,46,-22,14,-38,-5,-19])
    })
  }
  const layers=[[266,'#e7ce9a'],[240,'#5e6267'],[5,'#fff8df',1]];
  ribbon(X,Y,hillRoad,4480,8510,layers);
  ribbon(X,Y,mountain,4500,11700,[[310,'#776455'],[270,'#b18762'],[167,'#8c664f']]);
  if(Y+640>8180)ribbon(X,Y,mountain,8180,11700,[[296,'#a1b6c8'],[268,'#f4f9ff'],[150,'#d7e5f2']]);
  box(990,4500,670,7400,'#555c69');
  for(let x of [1008,1638])box(x,4500,6,7400,'#ffe5ac');
  for(let y=4500;y<11700;y+=88)box(1318,y,6,44,'#faf1d4');
  if(X<3450&&X+640>1600){
    for(let i=0;i<36;i++){
      const x=X+rand()*640,y=Y+rand()*640;
      if(Math.abs(x-hillRoad(y))<380||x<1720||x>3400||y>8270)continue;
      dot(x+8,y+9,26,shade);dot(x,y,25,'#355d3b');dot(x-4,y-4,19,'#507a42');dot(x-8,y-9,11,'#729549')
    }
  }
  if(Y>7210&&X<3020&&X+640>1700)basilica();
  placeSign(600,4740,'PLAGES DU PRADO');
  placeSign(2400,4700,'NOTRE-DAME  ↓');
  placeSign(4130,4810,'PISTE DES MASSIFS');
  placeSign(4270,8240,'NEIGE   •   G');
  c.restore()
}
function landscape(X,Y){
  panier(X,Y);south(X,Y);
  if(X<1100&&Y< -4800&&Y> -9200){
    box(220,-7410,1150,660,'#0696b2');
    for(let y=-7400;y< -6760;y+=29)for(let x=240;x<1350;x+=77)box(x+y%38,y,39,3,'#50cbd4');
    box(548,-7430,247,720,'#18344699');
    box(550,-7430,210,720,'#4e5768');
    for(let y=-7430;y< -6710;y+=58)box(650,y,5,31,'white');
    for(let x of [330,544,755])for(let y=-8500;y< -5010;y+=55){
      if(x===330&&y< -6750&&y> -7450)continue;
      box(x,y,10,55,'#40505d');box(x,y,8,36,'#d6f1ee')
    }
    placeSign(521,-5520,'↖  SAUT   |   A55  ↑');
  }
  if(X<900&&Y< -8900&&Y> -12800){
    for(let y=-11900;y< -9560;y+=94)for(let s of [-1,1])at(550+s*211,y,0,()=>{
      c.shadowBlur=24;c.shadowColor=s<0?'#30ddff':'#fa36c3';
      box(-8,-34,16,75,c.shadowColor,4);box(-3,-34,6,75,'white');
      path(c.shadowColor,[-s*53,32,-s*28,0,-s*53,-32],5)
    })
  }
  if(X<4590&&X+640>3700&&Y<3120&&Y+640>2390){
    for(let x of [3875,4318])for(let y of [2470,2580,2690,2800]){
      box(x-20,y,40,92,'#ffefe2');
      for(let d=0;d<80;d+=30)box(x-20,y+d,40,14,'#dc4c28')
    }
    placeSign(4480,2720,'CHANTIER   •   SAUT')
  }
  for(let j of jumps)at(j.x,j.y,j.angle,()=>{
    box(-j.w/2,-j.h/2,j.w,j.h,'#252938');
    for(let y=-j.h/2;y<j.h/2;y+=12)box(-j.w/2,y,j.w,5,'#555d6c');
    for(let y of [-30,5,40])path('#ffcd27',[-j.w*.37,y,0,y-23,j.w*.37,y],12);
    for(let s of [-1,1])box(s*j.w/2-5,-j.h/2,10,j.h,'#ff713a')
  })
}
function mapDetail(scale){
  for(let j of jumps){
    if(distance(car,j)<1390)at((j.x-car.x)*scale,(j.y-car.y)*scale,j.angle,()=>path('#ff6709',[-6,5,0,-7,6,5]))
  }
  if(car.y<2900)return;
  at(-car.x*scale,-car.y*scale,0,()=>{
    c.scale(scale,scale);
    box(230,4500,5000,7200,'#829761');box(230,4500,740,7200,'#ebc273');
    box(990,4500,670,7200,'#c2c7bd');box(3430,8180,1800,3600,'#e0edf5');
    for(let fn of [hillRoad,mountain]){
      const coords=[];
      for(let y=4500;y<(fn===hillRoad?8500:11700);y+=40)coords.push(fn(y),y);
      path('#e8dbc8',coords,175)
    }
    dot(2310,8920,240,'#e69a4c')
  })
}

// Schematic city map. The airport corridor is compressed so the old town stays legible.
function overview(){
  const X=x=>330+x*.094,Y=y=>y< -4500?218+(y+4500)*.009:218+(y+4500)*.026;
  box(0,0,1280,720,'#070e1bcc');
  box(110,34,1060,650,'#0c192a',22);
  box(134,58,725,603,'#0c6484',12);
  box(352,58,507,603,'#334556');
  for(let [x,w] of roads)box(X(x-w/2),218,w*.094,234,'#7c909c');
  for(let y=-4410;y<4500;y+=900)box(362,Y(y)-3,450,6,'#7c909c');
  box(358,68,34,154,'#7c909c');
  box(352,452,507,209,'#607e52');box(352,452,65,209,'#e6bb65');
  box(423,452,58,209,'#899aa7');box(652,452,207,209,'#925f41');box(652,548,207,113,'#bbd7df');
  for(let f of [hillRoad,mountain]){
    let pts=[];
    for(let y=4500;y<(f===hillRoad?8600:11700);y+=50)pts.push(X(f(y)),Y(y));
    path('#f3e7d2',pts,6)
  }
  for(let [x,y,t] of [[151,88,'АЭРОПОРТ'],[151,161,'НЕОНОВЫЙ ТОННЕЛЬ'],[151,207,'РАЗВОДНОЙ МОСТ'],[151,348,'СТАРЫЙ ПОРТ'],[151,471,'ПРАДО'],[151,526,'ТРАМПЛИН'],[511,278,'ЛЕ-ПАНЬЕ'],[647,355,'СТРОЙКА'],[493,606,'БАЗИЛИКА'],[682,496,'ГРЯЗЬ'],[680,603,'СНЕГ']]){
    box(x-6,y-17,t.length*10+12,23,'#0b172cde',5);
    label(t,x,y,13,'white','bold','left')
  }
  for(let j of jobs)dot(X(j.x),Y(j.y),6,yellow);
  for(let j of jumps)at(X(j.x),Y(j.y),j.angle,()=>path('#ff8639',[-10,7,0,-10,10,7]));
  if(city.ride)dot(X(city.ride.dest.x),Y(city.ride.dest.y),9,'#41fca5');
  at(X(car.x),Y(car.y),car.a,()=>{
    dot(0,0,16,ink);path('#4addff',[-9,9,0,-13,9,9,0,5])
  });
  label('МАРСЕЛЬ',892,102,31,yellow,'italic 900','left');
  label('СХЕМА МАРШРУТОВ',893,126,14,'#adc6d0','bold','left');
  for(let [i,t] of ['Вы здесь','Клиент','Трамплин','Цель заказа'].entries()){
    dot(903,176+i*36,6,['#4addff',yellow,'#ff8639','#41fca5'][i]);label(t,922,182+i*36,16,'white','bold','left')
  }
  for(let [i,t] of ['E  •  Трансформация','N / Alt  •  Держать с газом','G  •  Гусеницы','Пробел  •  Парашют в полёте'].entries())label(t,892,365+i*33,15,'white','bold','left');
  label('Мост на шоссе A55',892,516,17,yellow,'bold','left');
  label('Слева — прыжок от 120 км/ч',892,542,15,'white','bold','left');
  label('Справа — проезд в аэропорт',892,568,15,'white','bold','left');
  label('M / Esc    Вернуться',892,632,19,'#63def9','bold','left')
}
