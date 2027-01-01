export const keys=new Set<string>();
export const bindKeys=(onPress:(c:string)=>void)=>{
 const d=(e:KeyboardEvent)=>{if(e.code.startsWith('Arrow')||e.code=='Space')e.preventDefault();if(!e.repeat)onPress(e.code);keys.add(e.code);};
 const u=(e:KeyboardEvent)=>keys.delete(e.code),clear=()=>keys.clear();
 addEventListener('keydown',d);addEventListener('keyup',u);addEventListener('blur',clear);
 return()=>{removeEventListener('keydown',d);removeEventListener('keyup',u);removeEventListener('blur',clear);};
};
const any=(...c:string[])=>c.some(k=>keys.has(k))?1:0;
export const readInput=()=>({throttle:any('KeyW','ArrowUp'),brake:any('KeyS','ArrowDown'),steer:any('KeyD','ArrowRight')-any('KeyA','ArrowLeft'),hand:any('Space'),horn:any('KeyH')});
export type Input=ReturnType<typeof readInput>;
