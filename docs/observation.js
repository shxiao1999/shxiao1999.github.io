import {clamp} from './ride.js?v=user-sync-1';
// Separate mouse wheel detents from a continuous trackpad burst. Reading is a
// real input latch: elapsed animation time alone never consumes the next step.
export class WheelIntent{
 constructor(){this.last=-Infinity;this.magnitude=0;this.direction=0;this.locked=false;this.settled=Infinity;this.lastAccepted=-Infinity;}
 latch({boundary=false,direction=1}={}){this.locked=true;this.settled=Infinity;this.boundary=boundary;this.gateDirection=direction;}
 settle(now){if(this.locked)this.settled=now;}
 accept({deltaY,deltaMode=0,time}){
  const m=Math.abs(deltaY),dir=Math.sign(deltaY),gap=time-this.last,prior=this.magnitude,reversed=this.direction!==0&&dir!==this.direction;
  const detent=deltaMode===1||(Number.isInteger(m)&&m>=48),fresh=gap>180||dir!==this.direction;
  this.last=time;this.magnitude=m;this.direction=dir;
  if(m<1)return false;
  if(this.locked&&dir===-this.gateDirection&&!Number.isFinite(this.settled))this.locked=false;
  if(this.locked){
   if(!Number.isFinite(this.settled)||time-this.settled<120)return false;
   if(this.boundary){if(time-this.settled<350||gap<650)return false;}
   else if(!(fresh||(detent&&time-this.settled>220&&time-this.lastAccepted>220)||(gap>45&&m>prior*1.8+4)))return false;
   this.locked=false;
  }
  if(!fresh&&!detent)return false;
  if(time-this.lastAccepted<150&&!reversed)return false;
  this.lastAccepted=time;return true;
 }
}
export function coverLook(x,y){const dead=v=>Math.sign(v)*Math.max(0,(Math.abs(v)-.12)/.88);return{yaw:dead(clamp(x,-1,1))*.045,pitch:y>0?-Math.pow(Math.max(0,(y-.16)/.84),1.4)*.17:dead(y)*-.035};}
export function createObservation({canvas,isBlocked,isReading,pause,wake,language}){
 const reset=document.createElement('button');reset.id='resetView';reset.type='button';reset.hidden=true;
 const toggle=document.createElement('button');toggle.id='observeMode';toggle.type='button';toggle.setAttribute('aria-pressed','false');
 const hint=document.createElement('div');hint.id='observeHint';hint.setAttribute('role','status');
 document.body.append(reset,toggle,hint);
 let tx=0,ty=0,x=0,y=0,held=false,active=false,returning=false,touchMode=false,start=null,dragged=false,suppressUntil=0,seen=false;
 const controls='button,a,input,select,textarea,dialog,#bottleLabel,#menu,#wallPreview';
 const clampAngles=()=>{tx=clamp(tx,isReading()?-.12:-1.35,isReading()?.12:1.35);ty=clamp(ty,isReading()?-.055:-.22,isReading()?.055:.32);};
 function finish(){if(!start)return;if(held){held=false;active=true;suppressUntil=performance.now()+250;canvas.releasePointerCapture?.(start.id);}start=null;document.body.classList.remove('observing-drag');wake();}
 document.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest(controls)||isBlocked()||(e.pointerType==='touch'&&!touchMode))return;
  start={id:e.pointerId,x:e.clientX,y:e.clientY,tx,ty};dragged=false;
 });
 document.addEventListener('pointermove',e=>{if(!start||e.pointerId!==start.id)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;
  if(!held&&Math.hypot(dx,dy)<6)return;
  if(!held){held=true;dragged=true;active=true;returning=false;pause();canvas.setPointerCapture?.(e.pointerId);document.body.classList.add('observing-drag');}
  tx=start.tx-dx*.0018;ty=start.ty+dy*.0014;clampAngles();e.preventDefault();wake();
 },{passive:false});
 document.addEventListener('pointerup',finish);document.addEventListener('pointercancel',finish);addEventListener('blur',finish);
 document.addEventListener('click',e=>{if(performance.now()<suppressUntil&&dragged&&!e.target.closest('#resetView,#observeMode')){e.preventDefault();e.stopImmediatePropagation();}},{capture:true});
 function center(){tx=ty=0;held=false;returning=true;start=null;touchMode=false;toggle.setAttribute('aria-pressed','false');document.body.classList.remove('touch-observe','observing-drag');wake();}
 reset.onclick=center;toggle.onclick=()=>{touchMode=!touchMode;toggle.setAttribute('aria-pressed',String(touchMode));document.body.classList.toggle('touch-observe',touchMode);if(!touchMode)center();wake();};
 return{
  get held(){return held;},get active(){return active;},get touchMode(){return touchMode;},center,
  step(dt,reduced){const k=reduced?1:1-Math.exp(-dt*16);x+=(tx-x)*k;y+=(ty-y)*k;
   if(returning&&Math.abs(x)+Math.abs(y)<.002){x=y=tx=ty=0;active=returning=false;}
   if(isReading()){clampAngles();x=clamp(x,-.12,.12);y=clamp(y,-.055,.055);}
   reset.hidden=!active;const zh=language()==='zh';reset.textContent=zh?'↺ 回正':'↺ Center view';toggle.textContent=zh?(touchMode?'退出观察':'自由观察'):(touchMode?'Finish looking':'Look around');
   hint.textContent=zh?'拖动空白处环顾 · 滚动继续前进':'Drag empty space to look · Scroll to ride';if(!seen){seen=true;setTimeout(()=>hint.classList.add('dismissed'),6000);}
   return{x,y,active,held,moving:Math.abs(tx-x)+Math.abs(ty-y)>.001};
  }
 };
}
