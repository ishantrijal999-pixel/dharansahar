import * as THREE from 'three';
import {World} from '../world/terrain';
import {lanePose,ahead} from './pathFollowing';
export function makeVehicle(color:number,w=1.8,len=4,ht=.8){
 const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color,roughness:.3,metalness:.4}),dark=new THREE.MeshStandardMaterial({color:0x15181a,roughness:.5});
 const box=(m:THREE.Material,x:number,y:number,z:number,a:number,b:number,c:number)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),m);q.position.set(x,y,z);q.castShadow=true;g.add(q);};
 box(mat,0,.4+ht/2,0,w,ht,len);box(dark,0,.7+ht,-len*.08,w*.9,.6,len*.5);
 for(const x of[-w/2,w/2])for(const z of[-len*.33,len*.33])box(dark,x,.35,z,.3,.7,.7);
 return Object.assign(g,{paint:mat});
}
export function spawnTraffic(w:World,scene:THREE.Scene,count=24){
 const kinds=[[1.8,4,.8,8],[.6,1.9,.5,10],[2.4,8,2,6]];
 const cars=Array.from({length:count},(_,n)=>{
  const path=w.paths[n%w.paths.length],k=kinds[n%5==0?2:n%3==0?1:0];
  const mesh=makeVehicle([0xe8e8e8,0x2f6db5,0xc0392b,0x2e8b57][n%4],k[0],k[1],k[2]);scene.add(mesh);
  return{mesh,path,s:(n*37)%(path.length-1),dir:n%2?1:-1,max:k[3],v:0,x:0,z:0,h:0};
 });
 return{cars,update(dt:number,px:number,pz:number){
  for(const c of cars){
   const blocked=ahead(c.x,c.z,c.h,px,pz)||cars.some(o=>o!==c&&ahead(c.x,c.z,c.h,o.x,o.z));
   c.v+=((blocked?0:c.max)-c.v)*Math.min(1,dt*(blocked?5:1));
   c.s+=c.dir*c.v*dt/2;
   if(c.s<=0||c.s>=c.path.length-1){c.dir*=-1;c.s=Math.max(0,Math.min(c.path.length-1,c.s));}
   const p=lanePose(c.path,c.s,c.dir);Object.assign(c,{x:p.x,z:p.z,h:p.h});
   c.mesh.position.set(p.x,p.y,p.z);c.mesh.rotation.set(p.pitch,p.h,0,'YXZ');
  }
 }};
}
