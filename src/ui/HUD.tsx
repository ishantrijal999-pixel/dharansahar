export function HUD(p:any){
 return<>
  <div className="p" style={{left:12,top:12,maxWidth:320}}>
   <b>{p.job}</b><div>{p.dist} m away, {p.timer}s elapsed</div><div>Rs {p.money}, damage {p.damage}%</div><div>{p.msg}</div></div>
  <div className="p" style={{left:12,bottom:12}}>
   <div style={{fontSize:40}}>{p.speed} km/h</div><div>Gear {p.gear||'R'}, {p.rpm} rpm</div><div>Altitude {p.alt} m (game scale)</div></div>
  <div className="p" style={{right:12,top:12}}>
   <button onClick={p.onTime}>{p.time}</button><button onClick={p.onWet}>{p.wet?'Monsoon':'Dry'}</button>
   <button onClick={p.onDrive}>{p.drive}</button><button onClick={p.onPaint}>Paint</button>
   <div>WASD drive, Space handbrake, H horn, P photo, Enter save shot, R reset, T telemetry</div>
   {p.tele&&<pre>{p.tele}</pre>}</div>
 </>;
}
