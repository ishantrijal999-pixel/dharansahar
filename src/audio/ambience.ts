export function ambience(ctx:AudioContext){
 const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const layer=(type:BiquadFilterType,freq:number)=>{const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  s.buffer=buf;s.loop=true;f.type=type;f.frequency.value=freq;g.gain.value=0;s.connect(f).connect(g).connect(ctx.destination);s.start();return g.gain;};
 const wind=layer('lowpass',350),rain=layer('highpass',2500),scrub=layer('bandpass',1100);let next=0;
 return(alt:number,wet:boolean,slip:number,templeDist:number)=>{const t=ctx.currentTime;
  wind.setTargetAtTime(.03+Math.max(0,alt)*.001,t,.5);rain.setTargetAtTime(wet?.07:0,t,.5);scrub.setTargetAtTime(Math.min(.15,Math.max(0,slip-1.5)*.03),t,.05);
  if(templeDist<90&&t>next){next=t+2.5;for(const f of[660,1320,1790]){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;
   g.gain.setValueAtTime(.05*(1-templeDist/90),t);g.gain.exponentialRampToValueAtTime(.0001,t+2);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+2);}}};
}
