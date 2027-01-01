import * as THREE from 'three';
import {World} from './terrain';
export const ZONES=[{name:'Bhanu Chowk',x:0,z:0},{name:'BPKIHS campus',x:-200,z:230},{name:'Bijayapur Ridge',x:260,z:-330},{name:'Hill viewpoint',x:20,z:-655}];
export function instanced(geo:THREE.BufferGeometry,color:number,list:{x:number,y:number,z:number,sx:number,sy:number,sz:number,r?:number}[]){
 const m=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color,roughness:.8}),list.length),o=new THREE.Object3D();
 list.forEach((b,i)=>{o.position.set(b.x,b.y,b.z);o.scale.set(b.sx,b.sy,b.sz);o.rotation.y=b.r||0;o.updateMatrix();m.setMatrixAt(i,o.matrix);});
 m.castShadow=true;return m;
}
export function buildDistricts(w:World){
 const g=new THREE.Group(),houses=[[],[],[],[]],trees=[],bamboo=[],rails=[],bumps=[],poles=[];
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 w.paths.forEach((path,pi)=>path.forEach((s,i)=>{
  const name=w.roads[pi].name,town=s.z>-110&&Math.abs(s.z-60)>30;
  for(const side of[-1,1]){
   const at=(d:number)=>({x:s.x-s.tz*side*d,z:s.z+s.tx*side*d});
   if(i%6==0){const p=at(s.w/2+7+rnd()*3),clear=w.nearest(p.x,p.z),y=w.terrain(p.x,p.z);
    if(town&&name!='Campus Boulevard'&&clear.d>clear.s?.w/2+5){const h=4+rnd()*6;houses[(rnd()*4)|0].push({...p,y:y+h/2,sx:7,sy:h,sz:7,r:Math.atan2(s.tx,s.tz)});}
    else if(Math.abs(s.z-60)>30&&(!clear.s||clear.d>clear.s.w/2+3))(name=='Bijayapur Ridge'&&rnd()>.5?bamboo:trees).push({...p,y:y+3,sx:1+rnd(),sy:1+rnd()*.6,sz:1+rnd()});}
   if(i%12==0&&town){const p=at(s.w/2+1);poles.push({...p,y:s.y+3,sx:1,sy:1,sz:1});}
   if((name=='Hill Highway'||Math.abs(s.z-60)<30)&&i%2==0){const p=at(s.w/2+.4);rails.push({...p,y:s.y+.6,sx:.25,sy:.8,sz:2.6,r:Math.atan2(s.tx,s.tz)});}
  }
  if(name=='Campus Boulevard'&&i%35==17)bumps.push({x:s.x,y:s.y+.15,z:s.z,sx:s.w,sy:.18,sz:.7,r:Math.atan2(s.tx,s.tz)});
 }));
 const box=new THREE.BoxGeometry();
 [0xd9c7a3,0xb85c4a,0x5f8fa8,0xe3e0d5].forEach((c,i)=>g.add(instanced(box,c,houses[i])));
 g.add(instanced(new THREE.ConeGeometry(2,7,6),0x234d2c,trees),instanced(new THREE.CylinderGeometry(.8,.2,7,5),0x8aa83e,bamboo),
  instanced(box,0xd8d8d0,rails),instanced(box,0xe0b422,bumps),instanced(new THREE.CylinderGeometry(.1,.14,6,5),0x44474a,poles));
 const lamps=instanced(new THREE.SphereGeometry(.35,6,4),0xffe2a0,poles.map(p=>({...p,y:p.y+3})));
 (lamps.material as THREE.MeshStandardMaterial).emissive.set(0xffc35a);g.add(lamps);
 return{group:g,lamps};
}
