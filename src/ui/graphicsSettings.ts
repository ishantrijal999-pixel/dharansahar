import * as THREE from 'three';
export const TIMES=['Morning','Midday','Golden hour','Dusk'];
const P=[{sky:0xbcd6e6,sun:0xffe9c9,i:2,pos:[300,200,100],env:.5},{sky:0x9fc8ee,sun:0xffffff,i:3,pos:[20,400,40],env:.6},
 {sky:0xe8b27a,sun:0xffa04d,i:2.4,pos:[-300,90,80],env:.4},{sky:0x26324d,sun:0x8090ff,i:.4,pos:[-100,60,-200],env:.12}];
export function applyLook(scene:THREE.Scene,sun:THREE.DirectionalLight,road:THREE.MeshStandardMaterial,lamps:THREE.InstancedMesh,time:number,wet:boolean){
 const p=P[time],sky=new THREE.Color(p.sky);if(wet)sky.multiplyScalar(.6);
 scene.background=sky;scene.fog=new THREE.FogExp2(sky,wet?.007:.0028);scene.environmentIntensity=p.env;
 sun.color.set(p.sun);sun.intensity=wet?p.i*.35:p.i;sun.userData.offset=p.pos;
 road.roughness=wet?.12:.9;road.metalness=wet?.45:0;road.color.set(wet?0x22252a:0x4a4c50);
 (lamps.material as THREE.MeshStandardMaterial).emissiveIntensity=time==3?3:0;
}
