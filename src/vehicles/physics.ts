import {Input} from './controls';
import {Ground,newSusp,stepSusp} from './suspension';
export const newCar=()=>({x:-3,z:330,h:Math.PI,u:0,v:0,yaw:0,gear:1,rpm:900,slip:0,damage:0,susp:newSusp()});
export type Car=ReturnType<typeof newCar>;
export function stepCar(c:Car,i:Input,ground:Ground,drive:'FWD'|'RWD',wet:boolean,dt:number){
 const fx=Math.sin(c.h),fz=Math.cos(c.h),grade=(ground(c.x+fx*2,c.z+fz*2)-ground(c.x-fx*2,c.z-fz*2))/4;
 const mu=wet?.65:1,reversing=c.u<.5&&i.brake&&!i.throttle;
 const traction=drive=='FWD'?1-Math.max(0,grade)*.8:1+Math.max(0,grade)*.3;
 let a=i.throttle*Math.min(9*mu,11-c.u*.22)*traction;
 if(reversing)a=c.u>-8?-4:0;else if(i.brake)a-=Math.sign(c.u)*14*mu;
 a-=grade*9.8+c.u*.04+c.u*Math.abs(c.u)*.002+(i.hand?Math.sign(c.u)*6:0);
 const prev=c.u;c.u+=a*dt;
 if(!i.throttle&&!reversing&&Math.abs(c.u)<.6&&(i.brake||i.hand||Math.abs(grade)<.03))c.u=0;
 // steering: tighter at low speed; lateral velocity bleeds with grip
 const target=-i.steer*Math.min(Math.abs(c.u)/6,1)*Math.sign(c.u)*2.1/(1+Math.abs(c.u)*.045);
 const rearLoose=i.hand||(drive=='RWD'&&i.throttle&&Math.abs(i.steer)&&wet);
 c.yaw+=(target*(i.hand?1.5:1)-c.yaw)*Math.min(1,dt*8*mu);
 c.v+=c.yaw*c.u*dt*(rearLoose?.6:.12);
 c.v*=Math.exp(-(rearLoose?1.8:8)*mu*dt);
 c.h+=c.yaw*dt;c.slip=Math.abs(c.v);
 c.x+=(Math.sin(c.h)*c.u+Math.cos(c.h)*c.v)*dt;c.z+=(Math.cos(c.h)*c.u-Math.sin(c.h)*c.v)*dt;
 c.x=Math.max(-395,Math.min(395,c.x));c.z=Math.max(-695,Math.min(495,c.z));
 const s=Math.abs(c.u);c.gear=c.u<-.5?0:s<8?1:s<15?2:s<23?3:s<31?4:5;
 const lo=[0,0,8,15,23,31][c.gear];c.rpm+=(1200+Math.min(1,(s-lo)/9)*4800+i.throttle*500-c.rpm)*Math.min(1,dt*10);
 stepSusp(c.susp,ground,c.x,c.z,c.h,(c.u-prev)/dt,c.yaw*c.u,dt);
}
