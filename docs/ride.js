// Shared, deterministic route and kick state, independent from rendering.
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export const lerp=(a,b,t)=>a+(b-a)*t;
export const phases={cruise:.18,about:.365,shop:.82,door:.91,inside:1,experience:1.33,contact:1.6,end:1.85};
// Match the moved car in the owner's Blender scene: front bumper Y ~= .40 m.
export const coastStartZ=15,aboutStopZ=-.40;
// Cubic Bezier approach: tangent direction changes continuously, max ~35deg.
const shopAngle=35*Math.PI/180;
const exterior=[15-Math.sin(shopAngle)*6,-18+Math.cos(shopAngle)*6];
const path=[[1,aboutStopZ],[1,aboutStopZ-3],[exterior[0]-Math.sin(shopAngle)*4,exterior[1]+Math.cos(shopAngle)*4],exterior];
const bezier=t=>{const u=1-t;return [0,1].map(k=>u*u*u*path[0][k]+3*u*u*t*path[1][k]+3*u*t*t*path[2][k]+t*t*t*path[3][k]);};
const lengths=[0];for(let i=1;i<=400;i++){const a=bezier((i-1)/400),b=bezier(i/400);lengths.push(lengths[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
function distanceParameter(progress){const d=clamp(progress)*lengths[400];let i=1;while(i<400&&lengths[i]<d)i++;return(i-1+(d-lengths[i-1])/(lengths[i]-lengths[i-1]))/400;}
export function route(p){p=Math.min(p,1);if(p<=.315){const t=clamp((p-.15)/.165),distance=(coastStartZ-aboutStopZ)/20*(p<.15?80*p:12+13.2*t-2.4*t*t-2.8*t*t*t);return{x:1,z:coastStartZ-distance,yaw:0,height:0}}if(p<.455)return{x:1,z:aboutStopZ,yaw:0,height:0};
 if(p>phases.shop){const t=clamp((p-phases.shop)/(1-phases.shop)),angle=shopAngle;return{x:lerp(exterior[0],15+Math.sin(angle)*.45,t),z:lerp(exterior[1],-18-Math.cos(angle)*.45,t),yaw:angle,height:lerp(.16,.35,smooth((t-.6)/.28))};}
 // Match speed at the curved approach / straight entrance join.
 const travel=clamp((p-.455)/(phases.shop-.455)),endSlope=(6.45/.18)*(phases.shop-.455)/lengths[400],distance=travel*travel*((3-endSlope)+(endSlope-2)*travel),t=distanceParameter(distance),u=1-t;
 const x=u*u*u*path[0][0]+3*u*u*t*path[1][0]+3*u*t*t*path[2][0]+t*t*t*path[3][0];
 const z=u*u*u*path[0][1]+3*u*u*t*path[1][1]+3*u*t*t*path[2][1]+t*t*t*path[3][1];
 const dx=3*u*u*(path[1][0]-path[0][0])+6*u*t*(path[2][0]-path[1][0])+3*t*t*(path[3][0]-path[2][0]);
 const dz=3*u*u*(path[1][1]-path[0][1])+6*u*t*(path[2][1]-path[1][1])+3*t*t*(path[3][1]-path[2][1]);
 return{x,z,yaw:Math.atan2(dx,-dz),height:.16*smooth((x-6.4)/3.6)};}
export function about(p){const down=smooth((p-.18)/.135)*(1-smooth((p-.455)/.09)),raise=smooth((p-.18)/.135)*(1-smooth((p-.455)/.075));return{down,raise,reading:p>=.315&&p<=.455}}
export const CYCLE=4.4;
export function kickState(clock){const phase=(clock%CYCLE+CYCLE)%CYCLE;const kick=smooth((phase-.12)/.25)*(1-smooth((phase-.42)/.4));return{phase,kick,dip:.037*kick,lean:.021*kick};}
export function stage(p){if(p>=1.46)return 6;if(p>=1.17)return 5;return p<.215?0:p<.55?1:p<phases.shop-.01?2:p<.985?3:4;}
// Two exterior gestures: coast into bottle reading, lower bottle into doorway.
export function wheelDestination(p,delta){
 if(p>=phases.end-.005&&delta>0)return 0;
 const anchor=p>=.985&&p<=1.055?phases.inside:p>=1.285&&p<=1.38?phases.experience:p>=phases.end-.005?phases.end:p>=1.565?phases.contact:p;
 const stops=[0,phases.about,phases.door,phases.inside,phases.experience,phases.contact,phases.end];
 return delta>0?(stops.find(v=>v>anchor+.005)??phases.end):([...stops].reverse().find(v=>v<anchor-.005)??0);
}
