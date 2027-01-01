export type P=[number,number];
export interface Road{name:string;w:number;pts:P[]}
export interface Sample{x:number;z:number;y:number;tx:number;tz:number;slope:number;w:number}
export const RIVER=60;
export const baseHeight=(z:number)=>(500-z)*.01+Math.max(0,100-z)*.06+Math.max(0,-250-z)*.1;
export const FALLBACK:Road[]=[
{name:'Arterial',w:11,pts:[[0,480],[0,360],[5,250],[0,160],[0,60],[0,0],[0,-80]]},
{name:'Campus Boulevard',w:14,pts:[[0,250],[-90,245],[-200,230],[-310,180],[-320,80]]},
{name:'Bazaar',w:8,pts:[[-140,0],[-60,5],[0,0],[70,-10],[150,-40],[200,-120]]},
{name:'Bijayapur Ridge',w:7,pts:[[200,-120],[280,-150],[300,-220],[240,-260],[260,-330]]},
{name:'Hill Highway',w:9,pts:[[0,-80],[-20,-180],[40,-260],[150,-300],[160,-350],[40,-360],[-140,-390],[-150,-440],[0,-460],[150,-490],[150,-540],[0,-555],[-120,-590],[-100,-640],[20,-655]]}];
// Catmull-Rom resample at ~2 m
export function sampleRoad(r:Road):Sample[]{
 const p=r.pts,out:Sample[]=[];
 for(let i=0;i<p.length-1;i++){
  const a=p[Math.max(i-1,0)],b=p[i],c=p[i+1],d=p[Math.min(i+2,p.length-1)];
  const n=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/2));
  for(let k=0;k<n;k++){const t=k/n;
   const f=(j:0|1)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);
   out.push({x:f(0),z:f(1),y:baseHeight(f(1)),tx:0,tz:1,slope:0,w:r.w});}
 }
 const l=p[p.length-1];out.push({x:l[0],z:l[1],y:baseHeight(l[1]),tx:0,tz:1,slope:0,w:r.w});
 out.forEach((s,i)=>{const a=out[Math.max(i-1,0)],b=out[Math.min(i+1,out.length-1)],len=Math.hypot(b.x-a.x,b.z-a.z)||1;
  s.tx=(b.x-a.x)/len;s.tz=(b.z-a.z)/len;s.slope=(b.y-a.y)/len;});
 return out;
}
export async function loadRoads():Promise<Road[]>{
 try{const g=await(await fetch('data/roads.geojson')).json();
  const roads:Road[]=g.features.map((f:any)=>({name:'OSM',w:8,pts:f.geometry.coordinates.map(([lo,la]:number[]):P=>[(lo-87.2834)*99300*.25,-(la-26.8125)*111000*.25])
   .filter(([x,z]:P)=>Math.abs(x)<390&&z>-690&&z<490)})).filter((r:Road)=>r.pts.length>1);
  return roads.length?roads:FALLBACK;
 }catch{return FALLBACK;}
}
