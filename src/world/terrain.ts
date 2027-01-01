import * as THREE from 'three';
import {Road,Sample,sampleRoad,baseHeight,RIVER} from './roadSpline';
export class World{
 paths:Sample[][];grid=new Map<string,Sample[]>();
 constructor(public roads:Road[]){
  this.paths=roads.map(sampleRoad);
  for(const s of this.paths.flat()){const k=(s.x>>5)+','+(s.z>>5);if(!this.grid.has(k))this.grid.set(k,[]);this.grid.get(k).push(s);}
 }
 nearest(x:number,z:number){let s:Sample=null,d=1e9;
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of this.grid.get(((x>>5)+i)+','+((z>>5)+j))||[]){const q=Math.hypot(p.x-x,p.z-z);if(q<d){d=q;s=p;}}
  return{s,d};}
 natural(x:number,z:number){
  const hill=Math.sin(x*.031)*Math.cos(z*.027)*5+Math.sin((x+z)*.011)*6;
  return baseHeight(z)+hill*(z<-100?1.4:.4)-12*Math.exp(-(((z-RIVER)/14)**2));}
 terrain(x:number,z:number){
  const h=this.natural(x,z),{s,d}=this.nearest(x,z);
  if(!s||Math.abs(z-RIVER)<26)return h;
  const t=THREE.MathUtils.smoothstep(d,s.w/2+3,s.w/2+18);
  return THREE.MathUtils.lerp(s.y+(s.slope*((x-s.x)*s.tx+(z-s.z)*s.tz))-.25,h,t);}
 ground(x:number,z:number){
  const{s,d}=this.nearest(x,z);
  return s&&d<s.w/2+.5?s.y+s.slope*((x-s.x)*s.tx+(z-s.z)*s.tz)+.1:this.terrain(x,z);}
 build(roadMat:THREE.Material){
  const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});
  for(let cx=-300;cx<=300;cx+=200)for(let cz=-600;cz<=400;cz+=200){
   const geo=new THREE.PlaneGeometry(200,200,64,64).rotateX(-Math.PI/2),p=geo.attributes.position,col:number[]=[];
   for(let i=0;i<p.count;i++){const x=p.getX(i)+cx,z=p.getZ(i)+cz,y=this.terrain(x,z);p.setXYZ(i,x,y,z);
    const c=new THREE.Color(z<-150?0x355c36:0x6f7f4a).offsetHSL(0,0,Math.sin(x*.3)*Math.sin(z*.23)*.03);col.push(c.r,c.g,c.b);}
   geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
   const m=new THREE.Mesh(geo,mat);m.receiveShadow=true;g.add(m);
  }
  for(const path of this.paths){const v:number[]=[],uv:number[]=[],ix:number[]=[];
   path.forEach((s,i)=>{for(const side of[-1,1]){v.push(s.x-s.tz*side*s.w/2,s.y+.1,s.z+s.tx*side*s.w/2);uv.push(side,i/3);}
    if(i){const a=i*2-2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}});
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
   geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
   const m=new THREE.Mesh(geo,roadMat);m.receiveShadow=true;g.add(m);}
  const water=new THREE.Mesh(new THREE.PlaneGeometry(800,24).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x3d7d86,roughness:.1,metalness:.5}));
  water.position.set(0,baseHeight(RIVER)-7,RIVER);g.add(water);
  return g;
 }
}
