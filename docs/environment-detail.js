import {buildShopNeighbours} from './coastal-blocks.js?v=user-sync-1';
// V6 custom procedural construction. Dimensions in metres; shop parts stay
// shop-local until scene.js applies the one shared placement transform.
export function bevelBox(g,x,y,z,w,h,d,b,col){
 const ring=(Y,W,D)=>[[-W/2+b,-D/2],[W/2-b,-D/2],[W/2,-D/2+b],[W/2,D/2-b],[W/2-b,D/2],[-W/2+b,D/2],[-W/2,D/2-b],[-W/2,-D/2+b]].map(([X,Z])=>[x+X,Y,z+Z]);
 const a=ring(y-h/2,w-2*b,d-2*b),c=ring(y-h/2+b,w,d),e=ring(y+h/2-b,w,d),f=ring(y+h/2,w-2*b,d-2*b);
 for(let i=0;i<8;i++){const j=(i+1)%8;g.quad(a[i],a[j],c[j],c[i],col);g.quad(c[i],c[j],e[j],e[i],col);g.quad(e[i],e[j],f[j],f[i],col);g.tri([x,y+h/2,z],f[j],f[i],col);g.tri([x,y-h/2,z],a[i],a[j],col);}
}

export function coastalPalm(g,x,z,h,random){
 const {tube,quad,tri}=g,lean=.35+random()*.45,dir=random()*6.28;
 const center=t=>[x+Math.cos(dir)*lean*t*t,.16+h*t,z+Math.sin(dir)*lean*t*t];
 for(let j=0;j<14;j++){const a=j/14,b=(j+1)/14;tube(center(a),center(b),.21-.105*a,.21-.105*b,j%2?'#74604b':'#816b50',9);}
 for(let j=1;j<27;j++){const t=j/28,p=center(t);tube([p[0],p[1]-.025,p[2]],[p[0],p[1]+.025,p[2]],.213-.105*t,.21-.105*t,'#645742',9);}
 const crown=center(1);tube([crown[0],crown[1]-.12,crown[2]],[crown[0],crown[1]+.34,crown[2]],.19,.11,'#727648',10);
 // Curved central rachis with individual tapered leaflets, not broad triangles.
 for(let k=0;k<10;k++){
  const theta=k*Math.PI*2/10+.22,reach=2.15+random()*.75,rise=.65+random()*.25,drop=.8+random()*.65;
  const p=t=>[crown[0]+Math.cos(theta)*reach*t,crown[1]+rise*Math.sin(t*Math.PI)-drop*t*t,crown[2]+Math.sin(theta)*reach*t];
  for(let j=0;j<12;j++){
   const t=j/12,a=p(t),b=p((j+1)/12);tube(a,b,.023*(1-t)+.006,.023*(1-(j+1)/12)+.006,'#80814b',5);
   if(j<1)continue;const breadth=.63*Math.sin(Math.PI*t)**.7,side=[-Math.sin(theta),0,Math.cos(theta)];
   for(const s of[-1,1]){const tip=a.map((v,i)=>v+side[i]*breadth*s+(i===1?-.18:0)+(i===0?Math.cos(theta)*.30:i===2?Math.sin(theta)*.30:0));const root2=p(Math.min(1,t+.055));tri(a,tip,root2,k%3===0?'#849058':k%2?'#526c4a':'#657a4a');}
  }
 }
 for(let k=0;k<3;k++){const a=k*2.1;tube([crown[0]+Math.cos(a)*.16,crown[1]-.14,crown[2]+Math.sin(a)*.16],[crown[0]+Math.cos(a)*.2,crown[1]-.35,crown[2]+Math.sin(a)*.2],.12,.10,'#584c34',8);}
}

export function coastalDetail(g,random){
 const {box,tube,quad}=g;
 // Segmented promenade paving, expansion joints, low sea coping and drain grates.
 for(let z=-83;z<69;z+=2.2){box(-8,.158,z,2.8,.025,.018,'#9b9585');box(-8.2,.163,z+.65,.018,.018,2.15,'#aaa18d');box(-10.4,.96,z, .46,.10,2.17,'#dcc6a0');}
 for(let z=-72;z<55;z+=14){for(let n=0;n<7;n++)box(6.25,.021,z+n*.075,.30,.012,.027,'#303e3d');box(-6.6,.18,z,.11,.025,.38,'#878676');}
 // Sea-facing promenade rails remain on the sea side of the riding route.
 for(let z=-75;z<53;z+=4){tube([-10.4,.94,z],[-10.4,1.5,z],.035,.035,'#597371',7);tube([-10.4,1.48,z],[-10.4,1.48,z+3.97],.032,.032,'#7a8e82',7);}
 for(const z of[24,-15,-48]){
  for(let j=0;j<4;j++)bevelBox(g,-8.1,.66,z-.34+j*.20,1.45,.065,.16,.016,'#a08458');
  for(const x of[-8.62,-7.58]){box(x,.39,z,.07,.52,.71,'#343f3b');box(x,.86,z-.43,.07,.50,.07,'#343f3b');}for(let j=0;j<3;j++)box(-8.1,.89+j*.13,z-.45,1.45,.10,.07,'#94784e');
 }
 // Restrained power lines: silhouette detail overhead, outside the camera aisle.
 for(const z of[32,-34,-63]){tube([12,.2,z],[12,7,z],.12,.085,'#6c6151',9);box(12,6.5,z,2,.12,.12,'#7c6b51');for(const x of[11.25,12.75]){let prev=[x,6.65,z];for(let j=1;j<=14;j++){const t=j/14,p=[x,6.65-.65*Math.sin(t*Math.PI),z-29*t];tube(prev,p,.012,.012,'#394e4d',5);prev=p;}}}
}

export function shopDetail(g,desk){
 const {box,tube,quad}=g;
 buildShopNeighbours(g);
 // Warm timber floor: geometry seams run with the planks, not arbitrary noise.
 const timber=['#8e6a47','#92704d','#9c7952','#896647'];
 for(let row=0;row<20;row++){const z=-28.36+row*.26;for(let j=0;j<5;j++){const x=13.75+j*2.02;box(x+1, .357,z,1.995,.018,.245,timber[(row+j*3)%4]);}}
 // Skirting boards, ceiling beams and a perimeter picture rail.
 for(const x of[13.56,24.035]){box(x,.5,-25.94,.065,.25,5.45,'#414c43');box(x,3.90,-25.94,.065,.10,5.45,'#5b5a45');}
 box(18.8,.5,-28.54,10.4,.25,.075,'#414c43');
 for(const z of[-23.65,-25.55,-27.65])box(18.8,4.02,z,10.3,.25,.16,'#4c4d3d');
 // Pegboard panel joints, exposed frame, mounting pegs and paired deck supports.
 for(const x of[13.69,17.1,20.5,23.91])box(x,2.37,-28.49,.055,3.99,.035,'#524f3b');
 for(const y of[.4,4.34])box(18.8,y,-28.49,10.27,.055,.055,'#b79e6d');
 for(const [x,ys]of[[15.85,[3.35,2.75,2.15,1.55]],[18.8,[3.35,2.75,2.15,1.55]],[21.75,[3.35,2.75,1.55,.95]]])for(const [index,y] of ys.entries())for(const s of[-1,1]){
  const z=-28.25+index*.16;
  tube([x+s*.75,y-.43,-28.47],[x+s*.75,y-.43,z+.03],.022,.022,'#333e38',7);tube([x+s*.75,y-.43,z+.03],[x+s*.75,y-.35,z+.055],.022,.022,'#b7a478',7);
 }
 // Fascia and inset display trim preserve the central two-door opening.
 box(18.8,4.36,-22.98,11.02,.25,.43,'#192f31');box(18.8,3.24,-22.94,10.9,.1,.24,'#a07c50');
 for(const x of[13.48,17.67,19.94,24.12]){
  box(x,1.75,-22.98,.18,2.94,.22,'#203b39');box(x-.045,1.75,-22.85,.025,2.90,.028,'#b69c70');
  for(const y of[.7,1.6,2.6])tube([x-.055,y,-22.83],[x-.055,y,-22.80],.018,.018,'#c7b68f',7);
 }
 for(const x of[15.6,22]){box(x,.83,-23.17,3.94,.12,.62,'#a78654');box(x,.92,-23.32,3.86,.05,.32,'#5b6a55');box(x,3.18,-23.18,3.98,.06,.16,'#e4c789');}
 // Shallow shop parapet: layered roof edge and terra-cotta coping.
 box(18.8,4.73,-23.15,11.03,.30,.45,'#ad8260');box(18.8,4.93,-23.15,11.20,.12,.58,'#bd956b');
 for(let x=13.26;x<24.35;x+=.34)tube([x,4.99,-23.48],[x,4.99,-22.85],.11,.11,'#a96f4e',9);
 // Two short side canopies leave the sign and central door readable.
 for(const x of[15.6,22]){
  const w=4;for(let j=0;j<12;j++){const a=x-w/2+j*w/12,b=a+w/12;quad([a,3.29,-22.93],[b,3.29,-22.93],[b,2.98,-22.18],[a,2.98,-22.18],j%2?'#c5b58d':'#315850');box((a+b)/2,2.91,-22.18,w/12,.14,.045,j%2?'#c5b58d':'#315850');}
  for(const s of[-1,1])tube([x+s*1.9,2.68,-22.96],[x+s*1.9,2.98,-22.19],.022,.022,'#404b3f',6);
 }
 // The light aperture has no opaque lid under it; fixtures own the warm field.
 for(const x of[15,18.8,22.6]){tube([x,3.16,-25.5],[x,3.08,-25.5],.335,.335,'#d2af6e',24);tube([x,3.075,-25.5],[x,3.055,-25.5],.255,.255,'#ffe5ab',24);box(x,3.37,-25.5,.11,.13,.11,'#36433d');}
 // Record bins and left-wall storage: separate slats, dividers and sleeves.
 for(const x of[14.7,16.2]){
  for(let j=0;j<4;j++){box(x, .63+j*.12,-23.82,1.23,.085,.055,'#b39361');box(x-.63,.8,-24.16,.07,.53,.72,'#806740');box(x+.63,.8,-24.16,.07,.53,.72,'#806740');}
  for(const s of[-1,1])box(x+s*.48,.54,-24.16,.06,.43,.50,'#475344');
 }
 box(13.94,1.05,-26.5,.64,.12,2.5,'#98774f');for(const z of[-27.6,-25.4])box(13.91,.71,z,.42,.62,.10,'#4d5c4c');
 for(const z of[-27.35,-26.7]){
  bevelBox(g,13.94,1.17,z,.48,.12,.49,.025,'#344743');tube([13.94,1.237,z],[13.94,1.243,z],.19,.19,'#1d302f',32);tube([13.94,1.245,z],[13.94,1.25,z],.06,.06,'#b9ac7c',20);tube([14.13,1.27,z-.17],[14.09,1.27,z+.08],.013,.013,'#baa984',8);tube([14.09,1.27,z+.08],[14.02,1.25,z+.13],.013,.013,'#baa984',8);
 }
 // Desk refinement follows its actual footprint and keeps all ticket planes free.
 bevelBox(g,desk.x,desk.y,desk.z,desk.width+.015,.10,desk.depth+.015,.018,'#aa8859');
 for(const x of[desk.x-desk.width/2+.08,desk.x+desk.width/2-.08])for(const z of[desk.z-desk.depth/2+.08,desk.z+desk.depth/2-.08]){
  tube([x,desk.y-.06,z],[x,desk.y-.14,z],.025,.025,'#b8ae88',9);box(x,.36,z,.13,.06,.13,'#283c36');
 }
 // One plugged wall speaker above the desk, behind the reading camera.
 bevelBox(g,24.00,3.48,-27.62,.16,.52,.36,.018,'#283e3a');
 for(const y of[3.35,3.62])tube([23.906,y,-27.62],[23.895,y,-27.62],y<3.5?.105:.052,y<3.5?.105:.052,'#162c2a',20);
 tube([24.02,3.2,-27.62],[24.02,.65,-27.62],.012,.012,'#3e493c',6);
}

export function vintageCar(g){
 const {box,tube,quad}=g;
 bevelBox(g,4.6,.66,3,1.76,.60,4.10,.10,'#93644f');
 bevelBox(g,4.6,.88,4.33,1.69,.14,1.39,.035,'#a57558');
 // Sloped windshield and rear window give the silhouette a distinct roofline.
 quad([3.84,.93,3.75],[5.36,.93,3.75],[5.24,1.43,3.18],[3.96,1.43,3.18],'#436467');
 quad([5.36,.93,1.72],[3.84,.93,1.72],[3.98,1.43,2.22],[5.22,1.43,2.22],'#39585b');
 box(4.6,1.45,2.70,1.30,.09,1.04,'#ae8465');
 for(const x of[3.85,5.35]){quad([x,.95,1.79],[x,.95,3.68],[x,1.42,3.14],[x,1.42,2.26],'#3b5857');tube([x,1.42,2.65],[x,.93,2.65],.026,.026,'#b39775',6);box(x,.95,2.75,.04,.04,.27,'#d3c5a3');box(x,.64,3,.04,.045,3.5,'#d2b58a');}
 for(const z of[.93,5.09])bevelBox(g,4.6,.48,z,1.82,.13,.15,.025,'#b8b9a2');
 for(const x of[4.03,5.17]){box(x,.78,5.08,.34,.21,.045,'#ead2a0');box(x,.72,.93,.33,.16,.035,'#a94f40');}
 box(4.6,.65,5.10,.53,.17,.03,'#303d39');for(let j=0;j<6;j++)box(4.38+j*.085,.65,5.12,.024,.14,.02,'#a69e80');
 for(const x of[3.73,5.47])for(const z of[1.68,4.29]){tube([x-.10,.43,z],[x+.10,.43,z],.34,.34,'#263a36',24);tube([x-.105,.43,z],[x+.105,.43,z],.19,.19,'#bdb394',20);tube([x-.11,.43,z],[x+.11,.43,z],.08,.08,'#66796b',12);}
}
