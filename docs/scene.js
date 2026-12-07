import {buildCoastalBlocks} from './coastal-blocks.js?v=user-sync-1';
import {coastalPalm,coastalDetail,shopDetail,vintageCar,bevelBox} from './environment-detail.js?v=user-sync-1';
import {desk,poster} from './interior-route.js?v=user-sync-1';
// Authored scene geometry; metres, Y up. No network or rendering dependencies.
export const palette={sand:'#c3a783',road:'#57575d',curb:'#cebeaa',sea:'#517d89',black:'#25272b'};
export const groundRevision='joined-pavement-20261125';
// Original shop-local doorway maps onto the seafront pavement, facing arrivals.
export const shopPlacement={origin:[15,0,-18],yaw:-Math.PI*35/180};
export function shopPoint([x,y,z]){const c=Math.cos(shopPlacement.yaw),s=Math.sin(shopPlacement.yaw),dx=x-18.8,dz=z+23.1;return[15+c*dx+s*dz,y,-18-s*dx+c*dz]}
export function geometry(){const data=[];const rgb=c=>typeof c==='string'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255):c;
 function tri(a,b,c,color){const u=b.map((v,i)=>v-a[i]),v=c.map((n,i)=>n-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const p of[a,b,c])data.push(...p,...n.map(x=>x/l),...rgb(color));}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
 function box(x,y,z,w,h,d,col){const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;quad([a,c,g],[b,c,g],[b,e,g],[a,e,g],col);quad([b,c,f],[a,c,f],[a,e,f],[b,e,f],col);quad([a,c,f],[a,c,g],[a,e,g],[a,e,f],col);quad([b,c,g],[b,c,f],[b,e,f],[b,e,g],col);quad([a,e,g],[b,e,g],[b,e,f],[a,e,f],col);quad([a,c,f],[b,c,f],[b,c,g],[a,c,g],col)}
 function tube(a,b,r1,r2,col,s=9){let w=b.map((v,i)=>v-a[i]),len=Math.hypot(...w);w=w.map(v=>v/len);let u=Math.abs(w[1])<.95?[w[2],0,-w[0]]:[1,0,0],ul=Math.hypot(...u);u=u.map(v=>v/ul);const v=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]];const p=(o,r,t)=>o.map((q,i)=>q+r*(u[i]*Math.cos(t)+v[i]*Math.sin(t)));for(let i=0;i<s;i++){const t=i*2*Math.PI/s,k=(i+1)*2*Math.PI/s;quad(p(a,r1,t),p(a,r1,k),p(b,r2,k),p(b,r2,t),col);tri(b,p(b,r2,t),p(b,r2,k),col);tri(a,p(a,r1,k),p(a,r1,t),col)}}
 return{data,tri,quad,box,tube};}
let seed=52;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export function makeScene({stockDeck=null}={}){seed=52;const g=geometry(),{box,tube,quad,tri}=g;
 box(0,-.16,-10,13,.3,160,palette.road);box(-8,-.05,-10,3,.4,160,palette.curb);box(11.75,-.04,-4,3.5,.4,150,palette.curb);box(8.25,-.04,39.5,3.5,.4,63,palette.curb);box(8.25,-.04,-46,3.5,.4,66,palette.curb);
 box(-41,-.38,-25,62,.1,210,palette.sea);box(-10.4,.39,-10,.38,1.1,160,'#cfbea4');
 // Hills beyond the coastal stretch.
 for(let i=0;i<14;i++){let z=-55-i*6;tri([-65,-.25,z],[-44,3+rand()*5,z-15],[-20,-.25,z-20],'#7e8181')}
 for(let z=52;z>-82;z-=6){box(-.13,.012,z,.08,.018,3.6,'#d6ac57');box(.13,.012,z,.08,.018,3.6,'#d6ac57');if(z>8||z< -27)box(6.43,.06,z,.15,.13,5.8,z%12===0?'#aa7766':'#cbb9a4')}
 // Long flush driveway/ramp: route crosses the kerb without climbing a step.
 quad([6.4,.001,8],[10,.16,8],[10,.16,-13],[6.4,.001,-13],'#bfb0a0');
 function palm(x,z,h){coastalPalm(g,x,z,h,rand);}
 for(let z=40;z>-77;z-=10)palm(-7.7,z,6+rand()*2);for(let z=38;z>-75;z-=24)if(z>9||z< -31)palm(12,z,7+rand()*2);
 function lamp(x,z,dir){tube([x,.15,z],[x,4,z],.05,.045,'#474a47');tube([x,4,z],[x+dir*.8,4.2,z],.045,.045,'#474a47');box(x+dir*.8,4.14,z,.55,.12,.42,'#343b3b');box(x+dir*.8,4.06,z,.43,.025,.3,'#ffdb89')}
 for(let z=30;z>-65;z-=20)lamp(-6.8,z,1);
 buildCoastalBlocks(g);
 // Meet the pavement at x=13.5. Extending this slab to x=10 created two
 // coplanar ground surfaces across the entire approach (visible z-fighting).
 box(19.5,-.02,-14,12,.36,37,'#c2b19c');
 coastalDetail(g,rand);
 const shopVertexStart=g.data.length;
 // Warm perforated backing for the portfolio deck display.
 box(18.8,2.36,-28.61,10.25,4.05,.10,'#796e57');
 for(let x=13.9;x<23.8;x+=.32)for(let y=.48;y<4.25;y+=.32)box(x,y,-28.551,.022,.022,.008,'#49493e');
 // Shop-local geometry retained; rigid relocation below moves all its contents.
 box(18.8,2.3,-28.85,10.8,4.6,.3,'#8c9d95');box(13.4,2.3,-26,.25,4.6,5.7,'#8c9d95');box(24.2,2.3,-26,.25,4.6,5.7,'#8c9d95');box(18.8,4.55,-26,11,.2,5.9,'#a49983');box(18.8,.25,-25.9,10.2,.2,5,'#7e6750');box(18.8,4.1,-25.8,10,.12,5,'#5f5745');
 // Central entrance on facade axis, matching glazed displays on both sides.
 box(18.8,3.75,-23.12,10.9,.9,.32,'#252a2c');box(13.55,1.8,-23.1,.35,3.5,.35,'#272b2d');box(24.05,1.8,-23.1,.35,3.5,.35,'#272b2d');
 for(const x of[17.7,19.9])box(x,1.8,-23.1,.18,3.5,.3,'#272b2d');
 for(const x of[15.6,22]){box(x,.52,-23.1,4,.6,.32,'#272b2d');box(x,2,-23.19,4,.06,.06,'#2c3434');}
 for(const x of[15.6,22])box(x,2,-23.08,.07,2.6,.1,'#333b39');
 const deckCols=['#d7af63','#9b6255','#4d7880','#c5b58e','#737f58','#c98d64'];
 function deck(x,y,z,c){
  if(stockDeck){const scale=1.35/2.82,color=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);for(let i=0;i<stockDeck.length;i+=9){g.data.push(x-stockDeck[i+1]*scale,y+stockDeck[i]*scale,z+stockDeck[i+2]*scale,-stockDeck[i+4],stockDeck[i+3],stockDeck[i+5],...color);}return;}

  const pts=[],r=.215,half=.49;
  for(let j=0;j<=12;j++){const t=j*Math.PI/12;pts.push([Math.cos(t)*r,half+Math.sin(t)*r]);}
  for(let j=0;j<=12;j++){const t=Math.PI+j*Math.PI/12;pts.push([Math.cos(t)*r,-half+Math.sin(t)*r]);}
  const pt=(p,back=false)=>[x+p[0],y+p[1],z+.075*Math.pow(Math.max(0,(Math.abs(p[1])-.44)/.265),2)-(back?.045:0)];
  for(let j=0;j<pts.length;j++){const a=pts[j],b=pts[(j+1)%pts.length];tri([x,y,z],pt(a),pt(b),c);quad(pt(a),pt(a,true),pt(b,true),pt(b),'#b89760');}
  box(x,y,z+.065,.29,.53,.013,'#263f3f');box(x,y+.12,z+.076,.19,.035,.008,'#dfc595');
  for(const dy of[-.42,.42])for(const dx of[-.055,.055])tube([x+dx,y+dy,z+.060],[x+dx,y+dy,z+.077],.012,.012,'#c1b080',6);
 }
 [14.5,15.6,16.7,20.9,22,23.1].forEach((x,i)=>deck(x,2.05,x>20?-23.24:-23.7,deckCols[i]));
 for(const [i,x]of[14.7,16.2].entries()){box(x,.78,-24.2,1.2,.55,.7,'#9b7a51');for(let j=0;j<7;j++){box(x-.46+j*.15,1.22+rand()*.05,-24.12,.12,.5,.53,deckCols[(i+j)%6]);box(x-.45+j*.15,1.27,-23.84,.1,.2,.02,'#e0bf82')}}
 // Two matching leaves hinged at the jambs, swung 100 degrees OUT onto the forecourt.
 // Author each leaf flat, then rotate it about its own hinge before relocating the shop.
 function openDoor(hinge,side){
  const start=g.data.length,width=1.0;
  box(width/2,1.66,0,width,2.8,.1,'#2c3031');
  box(width/2,3.03,.065,width,.06,.035,'#515653');
  for(const y of[.55,2.72])box(.025,y,0,.065,.18,.14,'#a9936f');
  tube([.84,1.35,.105],[.84,1.65,.105],.025,.025,'#d0b27c');
  const colors=['#ddbd8e','#c37665','#638e91','#d4a45b','#b5b287'];
  for(let i=0;i<13;i++)box(.12+rand()*.65,.42+rand()*2.25,.06,.1+rand()*.14,.12+rand()*.19,.018,colors[i%5]);
  const a=100*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  for(let i=start;i<g.data.length;i+=9){
   const x=g.data[i],z=g.data[i+2],nx=g.data[i+3],nz=g.data[i+5];
   g.data[i]=hinge+side*c*x-side*s*z;g.data[i+2]=-23.1+s*x+c*z;
   g.data[i+3]=side*c*nx-side*s*nz;g.data[i+5]=s*nx+c*nz;
  }
 }
 openDoor(17.81,1);openDoor(19.79,-1);
 const posterCols=['#ddbd8e','#c37665','#638e91','#d4a45b','#b5b287'];
 for(let i=0;i<78;i++){const x=13.8+rand()*10,y=.7+rand()*2.3;if(x>17.8&&x<19.8)continue;if(((x>14.1&&x<17.5)||(x>20.1&&x<23.6))&&y>1)continue;box(x,y,-22.915,.12+rand()*.23,.14+rand()*.26,.025,posterCols[i%5])}
 for(const x of[15,18.8,22.6]){tube([x,4,-25.5],[x,3.3,-25.5],.025,.025,'#272b2c');tube([x,3.3,-25.5],[x,3.12,-25.5],.12,.36,'#66573e',16);tube([x,3.12,-25.5],[x,3.1,-25.5],.28,.28,'#ffd98b',16)}
 // The narrow desk runs along the left portion of the right wall. Its world
 // footprint is shared with the paper layout and remains a persistent mesh.
 // Bevelled tabletop is built by shopDetail at the same shared coordinates.
 box(desk.x,desk.y-.06,desk.z,desk.width+.02,.04,desk.depth+.02,'#453c30');
 for(const x of[desk.x-desk.width/2+.10,desk.x+desk.width/2-.10])for(const z of[desk.z-desk.depth/2+.12,desk.z+desk.depth/2-.12])box(x,.75,z,.10,.86,.10,'#3b4440');
 box(desk.x,.51,desk.z,desk.width-.16,.07,desk.depth-.20,'#6e624d');
 for(let z=desk.z-desk.depth/2+.06;z<desk.z+desk.depth/2-.04;z+=.19)box(desk.x,desk.top+.001,z,desk.width-.05,.002,.008,'#89704f');
 // The pair of left-window crates remains; the desk replaces the former
 // right-hand crate pair. Nothing is conditionally hidden for the wall view.
 // Wall poster backing and four small tape strips, all inside this shop.
 box(poster.x+.01,poster.y,poster.z,.012,poster.height,poster.width,'#ded0ad');
 for(const y of[poster.y-poster.height/2+.005,poster.y+poster.height/2-.005])for(const z of[poster.z-poster.width*.41,poster.z+poster.width*.41])box(poster.x-.01,y,z,.012,.10,.30,'#bba77b');
 shopDetail(g,desk);
 for(let i=shopVertexStart;i<g.data.length;i+=9){const p=shopPoint(g.data.slice(i,i+3));g.data[i]=p[0];g.data[i+1]=p[1];g.data[i+2]=p[2];const c=Math.cos(shopPlacement.yaw),s=Math.sin(shopPlacement.yaw),nx=g.data[i+3],nz=g.data[i+5];g.data[i+3]=c*nx+s*nz;g.data[i+5]=-s*nx+c*nz;}
 // Matching ramp to the empty doorway; future interior route continues straight.
 const ramp=[[-.95,.16,1.9],[.95,.16,1.9],[.95,.35,-.3],[-.95,.35,-.3]].map(([x,y,z])=>shopPoint([18.8+x,y,-23.1+z]));quad(...ramp,'#a48a6d');
 // Custom car retains the original parking footprint.
 vintageCar(g);
 return g.data;}
export function makeBottle(){const g=geometry(),{box,tube,quad}=g;
 const section=(y,w,d,b)=>[[-w/2+b,-d/2],[w/2-b,-d/2],[w/2,-d/2+b],[w/2,d/2-b],[w/2-b,d/2],[-w/2+b,d/2],[-w/2,d/2-b],[-w/2,-d/2+b]].map(([x,z])=>[x,y,z]);
 const rings=[section(-.50,.57,.27,.045),section(-.455,.64,.33,.045),section(.44,.64,.33,.045),section(.51,.59,.30,.045),section(.73,.24,.21,.04),section(.93,.24,.21,.04)];
 for(let k=0;k<rings.length-1;k++)for(let j=0;j<8;j++)quad(rings[k][j],rings[k][(j+1)%8],rings[k+1][(j+1)%8],rings[k+1][j],j%2?'#387f9a':'#27647e');
 for(let j=0;j<8;j++)g.tri([0,-.50,0],rings[0][(j+1)%8],rings[0][j],'#3e8198');
 tube([0,.93,0],[0,1.09,0],.139,.139,'#202927',24);
 for(let j=0;j<24;j++){const a=j*Math.PI/12;tube([.14*Math.cos(a),.95,.14*Math.sin(a)],[.14*Math.cos(a),1.075,.14*Math.sin(a)],.004,.004,'#526259',5);}
 tube([0,.934,0],[0,.95,0],.141,.141,'#baa66e',24);
 box(-.268,.03,.167,.012,.77,.006,'#9acbd4');box(.267,.03,.167,.008,.77,.006,'#7cb4c5');
 box(0,-.02,.17,.46,.74,.012,'#e6d2a5');
 // Right forearm enters from lower-right; palm behind, thumb across lower front.
 // The grip is below the reading area, with fingers around the far/right edge.
 tube([1.12,-1.03,.05],[.58,-.67,-.12],.13,.105,'#bd8968',10);tube([.58,-.67,-.12],[.25,-.42,-.17],.105,.105,'#ca9675',10);box(.23,-.34,-.17,.24,.31,.14,'#cb9676');
 for(let i=0;i<4;i++){const y=-.48+i*.086;tube([.36,y,-.16],[.37,y,.095],.038,.036,'#d3a080',8);tube([.37,y,.095],[.29,y,.14],.036,.033,'#d3a080',8)}
 tube([.21,-.48,.13],[-.11,-.43,.195],.048,.04,'#dda986',10);
 return g.data;}
export function makeRoadMarks(){const g=geometry();for(let i=-9;i<10;i++){g.box(-3.6,.015,i*4,.035,.008,.7,'#777676');g.box(2.4,.015,i*4+1,.025,.008,.4,'#727171')}return g.data;}
export function makeGlazing(){const g=geometry();for(const [left,right] of[[13.76,17.60],[20.00,23.87]]){
 const corners=[[left,.85,-23.12],[right,.85,-23.12],[right,3.20,-23.12],[left,3.20,-23.12]].map(shopPoint);g.quad(...corners,'#709b9f');
 }return g.data;}
export function makeSkateboard(){const g=geometry(),{box,tube,quad}=g;box(0,0,0,.225,.035,.66,'#393b40');
 // Actual world-space board and kicktail, not a screen overlay. No shoe styling.
 for(const end of[-1,1]){
  const p=(t,side,bottom=false)=>[side*.112*Math.cos(t*Math.PI/2),.075*Math.sin(t*Math.PI/2)**2-(bottom?.027:0),end*(.33+.14*Math.sin(t*Math.PI/2))];
  for(let j=0;j<10;j++){const a=j/10,b=(j+1)/10,face=[p(a,-1),p(a,1),p(b,1),p(b,-1)];quad(...(end<0?face:face.reverse()),'#343846');
   for(const side of[-1,1])quad(p(a,side),p(b,side),p(b,side,true),p(a,side,true),j%2?'#ce9765':'#e4b36f');
  }
  tube([-.13,-.07,end*.22],[.13,-.07,end*.22],.027,.027,'#9b9a91',10);for(const x of[-.13,.13])tube([x-.024,-.1,end*.22],[x+.024,-.1,end*.22],.045,.045,'#c6bda4',10);
 }
 for(const x of[-.07,.07])for(const z of[-.24,.24])box(x,.021,z,.012,.005,.012,'#b7b2a3');return g.data;}
