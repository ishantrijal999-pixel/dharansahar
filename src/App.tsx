import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {World} from './world/terrain';
import {loadRoads} from './world/roadSpline';
import {buildDistricts,ZONES} from './world/districts';
import {buildLandmarks} from './world/landmarks';
import {newCar,stepCar} from './vehicles/physics';
import {bindKeys,readInput} from './vehicles/controls';
import {spawnTraffic,makeVehicle} from './ai/trafficSpawner';
import {engineSynth} from './audio/engineSynth';
import {ambience} from './audio/ambience';
import {applyLook,TIMES} from './ui/graphicsSettings';
import {savePhoto} from './ui/photoMode';
import {HUD} from './ui/HUD';
import {Minimap} from './ui/Minimap';
const PAINTS=[0xd7263d,0x1b998b,0xf4d35e,0xf0f0f0,0x222222];
const load=()=>{try{return{money:0,paint:0,drive:'FWD',...JSON.parse(localStorage.getItem('dharan')||'{}')};}catch{return{money:0,paint:0,drive:'FWD'};}};

export function App(){
 const mount=useRef<HTMLDivElement>(null),cfg=useRef({...load(),time:0,wet:false,photo:false,tele:false});
 const[ui,setUi]=useState<any>(null);
 useEffect(()=>{let dead=false,stop=()=>{};
  loadRoads().then(roads=>{if(dead)return;
   const C=cfg.current,world=new World(roads),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.5,900);
   const r=new THREE.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(innerWidth,innerHeight);
   r.shadowMap.enabled=true;r.toneMapping=THREE.ACESFilmicToneMapping;mount.current.appendChild(r.domElement);
   scene.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment()).texture;
   const noise=new Uint8Array(64*64*4).map(()=>Math.random()*255),tex=new THREE.DataTexture(noise,64,64);
   tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(3,1);tex.needsUpdate=true;
   const road=new THREE.MeshStandardMaterial({bumpMap:tex,bumpScale:.6,side:THREE.DoubleSide});
   const dist=buildDistricts(world);scene.add(world.build(road),dist.group,buildLandmarks(world));
   const sun=new THREE.DirectionalLight();sun.castShadow=true;const sc=sun.shadow.camera;sc.left=sc.bottom=-60;sc.right=sc.top=60;sc.far=900;
   scene.add(sun,sun.target,new THREE.HemisphereLight(0xcfe8ff,0x334422,.5));
   const look=()=>applyLook(scene,sun,road,dist.lamps,C.time,C.wet);look();
   const player=makeVehicle(PAINTS[C.paint]);scene.add(player);
   const traffic=spawnTraffic(world,scene);
   const drops=new Float32Array(6000).map((_,i)=>(Math.random()-.5)*(i%3==1?30:60));
   const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(drops,3));
   const rain=new THREE.Points(rg,new THREE.PointsMaterial({color:0xbfd4e6,size:.12}));scene.add(rain);
   let car=newCar();car.susp.y=world.ground(car.x,car.z);
   let from=0,to=1,carrying=false,t=0,dmg0=0,msg='Drive to the pickup marker',hit=0,audio:any,shot=false,uiT=0,acc=0,fps=60,last=performance.now(),raf=0,orbit=0;
   const save=()=>{try{localStorage.setItem('dharan',JSON.stringify({money:C.money,paint:C.paint,drive:C.drive}));}catch{}};
   const beacon=new THREE.Mesh(new THREE.CylinderGeometry(3,3,30,16,1,true),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.35,depthWrite:false}));scene.add(beacon);
   const unbind=bindKeys(code=>{
    if(!audio){const ctx=new AudioContext();audio={ctx,engine:engineSynth(ctx),amb:ambience(ctx)};}
    if(code=='KeyP')C.photo=!C.photo;if(code=='KeyT')C.tele=!C.tele;if(code=='Enter'&&C.photo)shot=true;
    if(code=='KeyR'){car=newCar();car.susp.y=world.ground(car.x,car.z);}
   });
   // nearest road point to each zone, so markers stay reachable with OSM data
   const all=world.paths.flat(),zones=ZONES.map(z=>{const s=all.reduce((a,b)=>Math.hypot(a.x-z.x,a.z-z.z)<Math.hypot(b.x-z.x,b.z-z.z)?a:b);return{name:z.name,x:s.x,z:s.z,y:s.y};});
   const loop=(now:number)=>{raf=requestAnimationFrame(loop);
    const dt=Math.min(.05,(now-last)/1000);last=now;fps+=(1/Math.max(dt,.001)-fps)*.05;
    const input=readInput();
    if(!C.photo){
     acc+=dt;while(acc>1/120){stepCar(car,input,(x,z)=>world.ground(x,z),C.drive,C.wet,1/120);acc-=1/120;}
     traffic.update(dt,car.x,car.z);t+=dt;hit-=dt;
     for(const o of traffic.cars){const dx=car.x-o.x,dz=car.z-o.z,d=Math.hypot(dx,dz);
      if(d<2.4){car.x=o.x+dx/(d||1)*2.4;car.z=o.z+dz/(d||1)*2.4;if(hit<0){car.damage=Math.min(100,car.damage+Math.ceil(Math.abs(car.u)/2));car.u*=-.2;hit=1;}}}
     const goal=zones[carrying?to:from];
     if(Math.hypot(car.x-goal.x,car.z-goal.z)<8&&Math.abs(car.u)<3){
      if(!carrying){carrying=true;t=0;dmg0=car.damage;msg='Parcel loaded';}
      else{const climb=Math.max(0,zones[to].y-zones[from].y),time=Math.max(0,200-t|0),pay=Math.max(50,200+time+(climb*5|0)-(car.damage-dmg0)*8);
       C.money+=pay;save();msg=`Delivered: Rs ${pay} (time +${time}, climb +${climb*5|0})`;carrying=false;t=0;from=to;to=(to+1+((Math.random()*3)|0))%4;}}
    }
    const s=car.susp;player.position.set(car.x,s.y,car.z);player.rotation.set(s.pitch,car.h,s.roll,'YXZ');
    const fx=Math.sin(car.h),fz=Math.cos(car.h);
    if(C.photo){orbit+=input.steer*dt;const a=car.h+2.5+orbit;cam.position.set(car.x+Math.sin(a)*8,s.y+3,car.z+Math.cos(a)*8);cam.lookAt(car.x,s.y+1,car.z);}
    else{const want=new THREE.Vector3(car.x-fx*9,s.y+4,car.z-fz*9);want.y=Math.max(want.y,world.ground(want.x,want.z)+2);
     cam.position.lerp(want,1-Math.exp(-6*dt));cam.lookAt(car.x+fx*(3+car.u*.15),s.y+1,car.z+fz*(3+car.u*.15));}
    cam.fov=65+Math.min(18,Math.abs(car.u)*.5);cam.updateProjectionMatrix();
    const o=sun.userData.offset;sun.position.set(car.x+o[0],s.y+o[1],car.z+o[2]);sun.target.position.set(car.x,s.y,car.z);
    rain.visible=C.wet;rain.position.set(car.x,s.y+8,car.z);
    if(C.wet){for(let i=1;i<drops.length;i+=3){drops[i]-=25*dt;if(drops[i]<-10)drops[i]+=25;}rg.attributes.position.needsUpdate=true;}
    const goal=zones[carrying?to:from];beacon.position.set(goal.x,goal.y+15,goal.z);
    if(audio){audio.engine(car.rpm,input.throttle,input.horn);audio.amb(s.y,C.wet,car.slip,Math.hypot(car.x-280,car.z+150));}
    r.render(scene,cam);if(shot){savePhoto(r.domElement);shot=false;}
    if((uiT+=dt)>.1){uiT=0;setUi({world,x:car.x,z:car.z,h:car.h,target:goal,photo:C.photo,
     job:(carrying?'Deliver to ':'Pick up at ')+goal.name,dist:Math.hypot(car.x-goal.x,car.z-goal.z)|0,timer:t|0,money:C.money,damage:car.damage,msg,
     speed:Math.abs(car.u*3.6)|0,gear:car.gear,rpm:car.rpm|0,alt:349+s.y*12|0,time:TIMES[C.time],wet:C.wet,drive:C.drive,
     tele:C.tele&&`fps ${fps|0}\ncalls ${r.info.render.calls}\ntris ${r.info.render.triangles}\nx ${car.x|0} z ${car.z|0}\nslip ${car.slip.toFixed(1)}`,
     onTime:()=>{C.time=(C.time+1)%4;look();},onWet:()=>{C.wet=!C.wet;look();},onDrive:()=>{C.drive=C.drive=='FWD'?'RWD':'FWD';save();},
     onPaint:()=>{C.paint=(C.paint+1)%PAINTS.length;player.paint.color.set(PAINTS[C.paint]);save();}});}
   };
   raf=requestAnimationFrame(loop);
   const resize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setSize(innerWidth,innerHeight);};addEventListener('resize',resize);
   stop=()=>{cancelAnimationFrame(raf);unbind();removeEventListener('resize',resize);audio?.ctx.close();r.dispose();r.domElement.remove();};
  });
  return()=>{dead=true;stop();};
 },[]);
 return<><div ref={mount} onMouseDown={e=>e.preventDefault()}/>{ui&&!ui.photo&&<><HUD {...ui}/><Minimap {...ui}/></>}</>;
}
