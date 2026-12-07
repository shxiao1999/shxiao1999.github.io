// Shop-local measurements; shared by the camera, paper surfaces and clearance checks.
// Facing the right wall, -Z is screen-left: desk first, poster to its right.
export const desk={x:23.5,y:1.24,z:-26.25,width:.95,depth:1.95,top:1.29};
export const poster={x:24.055,y:2.4,z:-24.6,width:1.6,height:2.10166};
export const interiorStops={wall:1,experience:1.33,contact:1.6,end:1.85};
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
const mix=(a,b,t)=>a+(b-a)*t;
function bezier(a,b,c,d,t){const u=1-t;return a.map((v,i)=>u*u*u*v+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i]);}
export function interiorPose(p){
 const enter=ease((p-1.055)/.23),contact=ease((p-1.38)/.185);
 const tablePitch=-70*Math.PI/180,tableHeight=2.95;
 // Aim the steeper reading view at the centre of the physical desktop.
 const tableEye=[desk.x-(tableHeight-desk.top)/Math.tan(-tablePitch),tableHeight,desk.z],contactEye=[21.5,2.4,poster.z];
 let eye=bezier([18.8,2.03,-23.55],[18.8,2.03,-24.15],[21.8,2.65,desk.z],tableEye,enter);
 if(p>1.38)eye=bezier(tableEye,[22.5,2.85,-25.9],[21.5,2.4,-24.9],contactEye,contact);
 eye[0]+=.9*ease((p-1.6)/.25);
 const turn=ease((p-1.055)/.185),lower=ease((p-1.12)/.165);
 return{eye,yaw:Math.PI/2*turn,pitch:mix(-.018,tablePitch,lower)*(1-contact),fov:mix(mix(63,52,enter),55,contact),enter,contact,
  section:p<1.17?'projects':p<1.46?'experience':'contact',
  wallInteractive:p>=.985&&p<=1.055,tableInteractive:p>=1.285&&p<=1.38,contactInteractive:p>=1.565&&p<=1.605};
}
