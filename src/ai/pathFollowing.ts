import {Sample} from '../world/roadSpline';
// Nepal drives on the left
export function lanePose(path:Sample[],s:number,dir:number){
 const i=Math.min(path.length-2,Math.max(0,Math.floor(s))),t=s-i,a=path[i],b=path[i+1],off=a.w/4;
 const tx=a.tx*dir,tz=a.tz*dir;
 return{x:a.x+(b.x-a.x)*t+tz*off,y:a.y+(b.y-a.y)*t+.1,z:a.z+(b.z-a.z)*t-tx*off,h:Math.atan2(tx,tz),pitch:-Math.atan(a.slope*dir)};
}
export const ahead=(x:number,z:number,h:number,ox:number,oz:number)=>{
 const dx=ox-x,dz=oz-z,f=dx*Math.sin(h)+dz*Math.cos(h),r=Math.abs(dx*Math.cos(h)-dz*Math.sin(h));
 return f>0&&f<12&&r<2.2;};
