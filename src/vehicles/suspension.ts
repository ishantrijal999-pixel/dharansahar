// four-wheel height probes + damped springs (engine-agnostic)
export type Ground=(x:number,z:number)=>number;
export const newSusp=()=>({y:0,vy:0,pitch:0,vp:0,roll:0,vr:0});
export function stepSusp(s:ReturnType<typeof newSusp>,ground:Ground,x:number,z:number,h:number,ax:number,ay:number,dt:number){
 const fx=Math.sin(h),fz=Math.cos(h),w=(f:number,r:number)=>ground(x+fx*f-fz*r,z+fz*f+fx*r);
 const fl=w(1.35,-.8),fr=w(1.35,.8),rl=w(-1.35,-.8),rr=w(-1.35,.8);
 const ty=(fl+fr+rl+rr)/4;
 const tp=-Math.atan2((fl+fr-rl-rr)/2,2.7)-ax*.006;
 const tr=Math.atan2((fl+rl-fr-rr)/2,1.6)-ay*.005;
 const spring=(p:number,v:number,t:number,k:number,c:number):[number,number]=>{v+=((t-p)*k-v*c)*dt;return[p+v*dt,v];};
 [s.y,s.vy]=spring(s.y,s.vy,ty,120,18);[s.pitch,s.vp]=spring(s.pitch,s.vp,tp,80,12);[s.roll,s.vr]=spring(s.roll,s.vr,tr,70,10);
}
