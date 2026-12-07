// Original neighbourhood. Near shop and street modules share construction,
// but silhouettes, apertures and shop contents follow their different uses.
export const blocks=[
 {z:39,l:9,h:7.1,kind:'pizza',name:'LAST SLICE',color:'#ef7952',accent:'#efc249'},
 {z:27,l:11,h:6.0,kind:'music',name:'LOW TIDE',color:'#396d91',accent:'#ec518b'},
 {z:15,l:9,h:7.7,kind:'clothes',name:'AFTER SUN',color:'#8e78ac',accent:'#48bdba'},
 {z:-40,l:10,h:6.8,kind:'tattoo',name:'SALT INK',color:'#ca778e',accent:'#91c999'},
 {z:-52,l:11,h:8.3,kind:'records',name:'B SIDE',color:'#d5ad62',accent:'#427b9a'},
 {z:-66,l:14,h:6.2,kind:'cafe',name:'COAST COFFEE',color:'#58968a',accent:'#e7a065'}
];
export const streetLights=blocks.map(b=>[6.0,2.6,b.z]);
export const reservedSpaces=[{use:'friends / conversation',bounds:[8.0,11.7,17,21]},{use:'skating friends',bounds:[-4,3,-6,7]},{use:'promenade walkers',bounds:[-9.7,-7.1,-12,12]}];
export function buildCoastalBlocks(g){for(const b of blocks)buildFrontage(g,b);streetProps(g);}
export function buildShopNeighbours(g){
 for(const [x,l,h,kind,color,accent] of[[10.8,4.6,6.2,'tattoo','#a16ca1','#e5bd60'],[27.3,5.6,7.3,'music','#327f94','#ec6488']]){
  const start=g.data.length;buildFrontage(g,{z:0,l,h,kind,color,accent});
  for(let i=start;i<g.data.length;i+=9){const X=g.data[i],Z=g.data[i+2],nx=g.data[i+3],nz=g.data[i+5];g.data[i]=x+Z;g.data[i+2]=-23.10-(X-6.7);g.data[i+3]=nz;g.data[i+5]=-nx;}
 }
}
function buildFrontage(g,b){
 const {box,tube,quad}=g,{z,l,h,color,accent,kind}=b,ink='#17243e',trim='#e5c8ae',back=11.8;
 // The front is physically open: side piers, end walls and rear wall enclose
 // two metres of visible interior, instead of painting windows on a solid box.
 box(back,h/2+.16,z,.28,h,l,color);
 for(const s of[-1,1])box(9.4,h/2+.16,z+s*l/2,5.1,h,.24,color);
 box(9.4,.21,z,5.1,.10,l,ink);box(9.4,3.3,z,5.2,.20,l,color);
 box(9.4,(h+3.4)/2,z,5.1,h-3.4,l,color);
 box(6.78,.46,z,.27,.5,l,ink);box(6.77,3.18,z,.40,.24,l+.18,ink);
 for(let k=-l/2+.12;k<l/2;k+=l/3){box(6.76,1.79,z+k,.32,2.64,.17,ink);box(6.55,1.8,z+k-.045,.045,2.54,.045,accent);}
 // Recessed shop floor, threshold, mullions, a side door and brass handles.
 box(7.22,.34,z,1.0,.12,l-.22,'#a8a091');box(6.57,.23,z,.46,.10,l-.20,trim);
 const door=z-l*.34;
 box(6.65,1.6,door,.12,2.45,1.1,ink);box(6.57,1.7,door,.03,1.8,.86,'#305b7a');
 tube([6.51,1.35,door+.30],[6.51,1.65,door+.30],.022,.022,'#e5b75f',7);
 for(const y of[.64,2.91])box(6.61,y,z,.16,.08,l-.15,trim);
 for(let k=0;k<2;k++){const Z=z-l*.05+k*l*.32;
  box(6.60,1.72,Z,.12,2.3,.065,trim);box(6.59,1.40,Z+.34,.05,.045,.64,trim);
 }
 // Each business owns a counter, stock and an actual fixture at the same position.
 box(9.35,.9,z+.5,.6,1.22,l*.60,kind==='music'? '#342940':'#865f4c');
 box(9.32,1.55,z+.5,.77,.10,l*.64,trim);
 box(11.58,1.8,z,.15,2.2,l*.84,'#1b2944');
 for(const y of[.85,1.4,1.95,2.5]){box(11.27,y,z,.72,.065,l*.79,trim);
  for(let j=0;j<Math.floor(l*1.6);j++){const Z=z-l*.36+j*.58;
   if(kind==='music'||kind==='cafe')tube([11.12,y+.04,Z],[11.12,y+.31,Z],.045,.034,j%3?'#af724e':'#cfb774',7);
   else box(11.10,y+.18,Z,.24,.27,.33,j%3===0?accent:j%3===1?'#d1bd8d':'#4d547b');
  }
 }
 if(kind==='pizza'){
  box(10.2,1.1,z-2.6,1.8,1.6,1.4,'#b5a9a1');box(9.27,1.12,z-2.6,.10,.68,.9,ink);box(9.20,1.08,z-2.6,.035,.25,.55,'#ffbf67');
  for(let j=0;j<4;j++)box(9.30,1.67+j*.065,z+.4,.48,.035,.50,'#e8c596');
 }else if(kind==='music'){
  box(10.1,.43,z+2,2.4,.40,2.3,ink);for(const Z of[z+1.4,z+2.5]){tube([10,.6,Z],[10,.85,Z],.25,.25,'#893c6b',12);tube([10,.85,Z],[10,.87,Z],.24,.24,trim,12);}
  tube([8.9,.3,z+1.4],[8.9,2.3,z+1.4],.018,.018,'#7b91a9',6);
 }else if(kind==='clothes'){
  for(const Z of[z-.4,z+1.4]){tube([8,.3,Z],[8,2.5,Z],.025,.025,trim,7);tube([8,2.5,Z],[10,2.5,Z],.025,.025,trim,7);for(let j=0;j<6;j++)box(8.2+j*.27,1.96,Z,.12,.84,.52,j%2?accent:'#e9bf7f');}
 }else if(kind==='tattoo'){
  box(8.9,.75,z+1.5,1.3,.18,1.9,ink);for(const Z of[z+.9,z+2.1])tube([8.9,.26,Z],[8.9,.75,Z],.06,.06,'#a9b5b5',8);
 }
 // Stable warm apertures, fluorescent ceiling bars and wall sconces.
 for(const Z of[z-l*.28,z+l*.28]){box(8.6,3.10,Z,1.25,.055,.13,'#ffda85');box(6.34,2.67,Z,.15,.28,.14,'#ffbd67');}
 // Sign casing, original lettering atlas attached outside in street-prints.js.
 box(6.48,3.58,z,.35,.64,l*.86,ink);box(6.28,3.58,z,.045,.47,l*.82,accent);
 // Diverse awnings: striped canvas / blade signage / flat metal marquee.
 if(kind==='pizza'||kind==='clothes'||kind==='cafe'){
  for(let j=0;j<16;j++){const a=z-l/2+j*l/16,c=a+l/16;quad([6.66,3.11,a],[6.66,3.11,c],[5.73,2.8,c],[5.73,2.8,a],j%2?accent:trim);box(5.73,2.73,(a+c)/2,.045,.15,l/16,j%2?accent:trim);}
 }else{box(6.1,3.05,z,1.4,.09,l-.2,ink);box(5.43,3.0,z,.05,.08,l-.2,accent);}
 // Upper flats: varying window rhythm, deep reveals, curtains and balconies.
 const bays=Math.floor(l/2.8);
 for(let j=0;j<bays;j++){const Z=z-l*.36+j*l*.72/Math.max(1,bays-1),Y=5.08;
  box(6.69,Y,Z,.14,1.66,1.35,ink);box(6.59,Y,Z,.035,1.40,1.1,j%2?'#ffd18b':'#416792');
  for(const s of[-1,1]){box(6.53,Y,Z+s*.69,.18,1.85,.10,trim);box(6.53,Y+s*.87,Z,.18,.1,1.48,trim);}
  box(6.48,Y,Z,.045,1.6,.055,ink);box(6.48,Y-.10,Z,.045,.055,1.33,ink);
  box(6.54,Y,Z-.43,.035,1.39,.20,j%2?'#e5c095':'#886b98');
  if(kind==='clothes'||kind==='records'){
   box(6.10,4.29,Z,1.22,.14,1.86,trim);tube([5.53,4.3,Z-.84],[5.53,5.15,Z-.84],.023,.023,ink,6);tube([5.53,4.3,Z+.84],[5.53,5.15,Z+.84],.023,.023,ink,6);tube([5.53,5.15,Z-.84],[5.53,5.15,Z+.84],.027,.027,ink,6);for(let k=0;k<7;k++)box(5.53,4.73,Z-.72+k*.24,.027,.77,.027,ink);
   box(5.88,4.48,Z+.52,.45,.30,.35,'#ce795f');tube([5.88,4.60,Z+.52],[5.84,5.02,Z+.50],.15,.03,'#407d67',7);
  }
 }
 // Roof trims, service pipes and occasional HVAC silhouetted above parapets.
 box(6.80,h+.18,z,.55,.25,l+.25,ink);box(6.77,h+.36,z,.66,.11,l+.40,trim);
 box(9.4,h+.15,z,4.9,.16,l,ink);box(9.3,h+.55,z+1.2,1.2,.70,1.3,'#67839a');
 for(let k=0;k<5;k++)box(8.67,h+.4+k*.1,z+1.2,.04,.025,1.05,ink);
 tube([6.51,.35,z+l/2-.17],[6.51,h+.2,z+l/2-.17],.045,.045,ink,7);
 // Quiet siding seams stay geometry anchored, spaced according to facade scale.
 for(let y=3.99;y<h;y+=.38)box(6.72,y,z,.025,.014,l-.30,'#726b86');
}
function streetProps(g){const{box,tube}=g,ink='#20334a';
 // Forecourt and sidewalk joints do not add a second coplanar ground slab.
 for(let z=-31;z<21;z+=2.0){box(11.75,.164,z,3.45,.006,.018,'#776782');if(z<5)box(19.50,.164,z,11.95,.006,.018,'#776782');}
 for(const x of[10.30,12.05,15.5,18.5,21.5,24.5])box(x,.164,-13,.018,.006,x<13?66:35,'#81738b');
 // Planters and public seating are outside the entrance / friends' clearance.
 for(const [x,z] of[[13.8,2.1],[22,-10],[24,-24]]){
  box(x,.49,z,1.05,.65,1.05,'#b86d69');box(x,.82,z,1.12,.10,1.12,'#293752');
  for(let i=0;i<7;i++){const a=i*2.39;tube([x,.84,z],[x+Math.cos(a)*.34,1.26+(i%3)*.17,z+Math.sin(a)*.34],.12,.035,i%2?'#4e9b8c':'#70a47c',7);}
 }
 for(const z of[19,32,-38,-53]){
  tube([5.8,.2,z],[5.8,1.12,z],.24,.24,ink,12);tube([5.8,1.12,z],[5.8,1.18,z],.27,.27,'#8d9b9c',12);box(5.58,.92,z,.025,.19,.22,'#e0c1a1');
 }
 for(const z of[22,-46]){ // Two complete bicycles, not placeholders.
  const x=5.55;for(const Z of[z-.59,z+.59]){const start=g.data.length;for(let k=0;k<24;k++){const a=k*Math.PI/12,b=(k+1)*Math.PI/12;for(const [r,R,c]of[[.29,.34,ink],[.275,.29,'#b7b9b4']]){const p=(radius,t,z)=>[Math.cos(t)*radius,Math.sin(t)*radius,z];g.quad(p(r,a,.04),p(R,a,.04),p(R,b,.04),p(r,b,.04),c);g.quad(p(R,a,-.04),p(R,b,-.04),p(R,b,.04),p(R,a,.04),c);}}for(let k=0;k<10;k++){const a=k*Math.PI/5;tube([0,0,.05],[Math.cos(a)*.29,Math.sin(a)*.29,.05],.007,.007,'#d1bfa3',5);}for(let i=start;i<g.data.length;i+=9){const X=g.data[i],Z0=g.data[i+2],nx=g.data[i+3],nz=g.data[i+5];g.data[i]=x+Z0;g.data[i+1]+=.56;g.data[i+2]=Z+X;g.data[i+3]=nz;g.data[i+5]=nx;}}
  for(const[a,b]of[[[x,.56,z-.59],[x,.69,z]],[[x,.69,z],[x,1.13,z-.18]],[[x,1.13,z-.18],[x,.56,z-.59]],[[x,1.13,z-.18],[x,1.12,z+.40]],[[x,1.12,z+.40],[x,.69,z]],[[x,1.12,z+.40],[x,.56,z+.59]]])tube(a,b,.022,.022,'#eb7e60',7);
  box(x,1.2,z-.19,.22,.065,.35,ink);tube([x,1.12,z+.40],[x,1.33,z+.49],.025,.025,ink,7);tube([x-.25,1.33,z+.49],[x+.25,1.33,z+.49],.021,.021,ink,7);
 }
 for(const z of[13,-36]){tube([5.8,.2,z],[5.8,3.4,z],.035,.035,ink,7);box(5.8,3.1,z,.55,.72,.07,'#d9b862');box(5.8,3.1,z+.04,.42,.05,.01,ink);}
}
