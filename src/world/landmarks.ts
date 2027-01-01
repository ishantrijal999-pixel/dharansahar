import * as THREE from 'three';
import {World} from './terrain';
export function buildLandmarks(w:World){
 const g=new THREE.Group();
 const add=(x:number,y:number,z:number,sx:number,sy:number,sz:number,color:number,geo:THREE.BufferGeometry=new THREE.BoxGeometry())=>{
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.7}));m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.castShadow=true;g.add(m);};
 // clock tower beside Bhanu Chowk
 let y=w.terrain(13,13);add(13,y+9,13,5,18,5,0xe8e0cc);add(13,y+20,13,6,4,6,0x9c3d32);add(13,y+20,9.9,2.6,2.6,.2,0xffffff);
 add(13,y+24,13,4.5,4,4.5,0x7a2e28,new THREE.ConeGeometry(1,1,4));
 // temple gate over the ridge road, with steps and shrine
 y=w.ground(280,-150);for(const dz of[-5,5])add(280,y+3.5,-150+dz,1.2,7,1.2,0xb5532f);
 add(280,y+7.5,-150,2,1.2,13,0xd9a42b);add(280,y+8.8,-150,3,.6,10,0x7a2e28);
 for(let i=0;i<8;i++)add(272+i*1.4,w.terrain(272+i*1.4,-335)+i*.35,-335,1.4,.4,5,0x8d8a80);
 add(286,w.terrain(286,-335)+5,-335,6,5,6,0xc9472f,new THREE.ConeGeometry(1,1,4));
 // viewpoint deck
 y=w.terrain(34,-668);add(34,y+.6,-668,16,.5,12,0x7c5c3e);for(let x=27;x<=41;x+=2)add(x,y+1.4,-674,.2,1.6,.2,0xddddcc);
 return g;
}
