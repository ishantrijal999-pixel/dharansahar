export function engineSynth(ctx:AudioContext){
 const out=ctx.createGain(),lp=ctx.createBiquadFilter(),a=ctx.createOscillator(),b=ctx.createOscillator(),horn=ctx.createOscillator(),hg=ctx.createGain();
 a.type='sawtooth';b.type='square';horn.type='square';horn.frequency.value=420;hg.gain.value=0;out.gain.value=0;
 a.connect(lp);b.connect(lp);lp.connect(out).connect(ctx.destination);horn.connect(hg).connect(ctx.destination);
 a.start();b.start();horn.start();
 return(rpm:number,throttle:number,honk:number)=>{const t=ctx.currentTime;
  a.frequency.setTargetAtTime(rpm/40,t,.03);b.frequency.setTargetAtTime(rpm/80,t,.03);
  lp.frequency.setTargetAtTime(300+rpm/6+throttle*500,t,.05);out.gain.setTargetAtTime(.04+throttle*.05,t,.05);hg.gain.setTargetAtTime(honk*.08,t,.01);};
}
