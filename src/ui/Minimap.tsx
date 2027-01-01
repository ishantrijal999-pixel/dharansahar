import {useEffect,useRef} from 'react';
import {World} from '../world/terrain';
export function Minimap({world,x,z,h,target}:{world:World,x:number,z:number,h:number,target:{x:number,z:number}}){
 const ref=useRef<HTMLCanvasElement>(null),base=useRef<HTMLCanvasElement>();
 useEffect(()=>{const c=document.createElement('canvas');c.width=160;c.height=240;const g=c.getContext('2d');
  for(let i=0;i<160;i++)for(let j=0;j<240;j++){const wx=i*5-400,wz=j*5-700,y=world.natural(wx,wz),band=Math.floor(y/8);
   g.fillStyle=band!=Math.floor(world.natural(wx+5,wz+5)/8)?'#d8c58f':`hsl(130 25% ${18+Math.max(0,y)*.3}%)`;g.fillRect(i,j,1,1);}
  g.strokeStyle='#fff';for(const p of world.paths){g.beginPath();p.forEach(s=>g.lineTo((s.x+400)/5,(s.z+700)/5));g.stroke();}
  base.current=c;},[world]);
 useEffect(()=>{const g=ref.current.getContext('2d');if(!base.current)return;g.drawImage(base.current,0,0);
  g.fillStyle='#ffd23f';g.beginPath();g.arc((target.x+400)/5,(target.z+700)/5,4,0,7);g.fill();
  g.save();g.translate((x+400)/5,(z+700)/5);g.rotate(-h);g.fillStyle='#ff4d4d';g.beginPath();g.moveTo(0,7);g.lineTo(-4,-4);g.lineTo(4,-4);g.fill();g.restore();});
 return<canvas ref={ref} width={160} height={240} className="p" style={{right:12,bottom:12,padding:4}}/>;
}
