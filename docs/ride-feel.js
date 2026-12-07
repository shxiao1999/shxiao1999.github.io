import {clamp,smooth} from './ride.js?v=user-sync-1';
// The eye sits a little behind the board centre. The complete board remains
// world-space and shares the rider's translation / direction at every stop.
export function coverRig(p){const weight=1-smooth((p-.10)/.115);return{setback:1.50*weight,height:-.48*weight};}
export function interiorDuration(from,to){
 const a=Math.min(from,to),b=Math.max(from,to);
 if(b<1)return null;
 const overlap=(lo,hi)=>Math.max(0,Math.min(b,hi)-Math.max(a,lo));
 return Math.max(.6,overlap(.82,1)/.18*1.8+overlap(1,1.33)/.33*3.2+overlap(1.33,1.6)/.27*2.8+overlap(1.6,1.85)/.25*2.6);
}
export function exteriorDuration(from,to){
 if(Math.max(from,to)>phasesDoor+.005)return null;
 const span=(lo,hi)=>Math.max(0,Math.min(Math.max(from,to),hi)-Math.max(Math.min(from,to),lo));
 // Duration is allocated per journey, not by the size of a wheel delta.
 return Math.max(.65,span(0,.365)/.365*4.2+span(.365,phasesDoor)/(phasesDoor-.365)*4.2);
}
const phasesDoor=.91;
export function readingDrift(distance,p){return 2.4*(1-Math.exp(-Math.max(0,distance)/2.4))*(1-smooth((p-.56)/.26));}
export function readingSpeed(raise,motion){return motion ? .22*smooth(raise) : 0;}
