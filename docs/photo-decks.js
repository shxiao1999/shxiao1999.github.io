import {shopPoint,geometry} from './scene.js?v=user-sync-1';

// Shop-local placements. These are scenery: no DOM buttons, hover, picking,
// project data, or dialog entries are created for them.
export const photoDecks=[];
export function photoDeckReview(search){
 const wall=new URLSearchParams(search).get('photo-wall');
 return ({overview:{eye:[18.8,2.45,-23.68],yaw:0,pitch:-.035,fov:82},left:{eye:[18.35,2.4,-25.95],yaw:-Math.PI/2,pitch:.04,fov:62},right:{eye:[19.05,2.4,-26.0],yaw:Math.PI/2,pitch:.035,fov:62},front:{eye:[18.8,2.4,-27.7],yaw:Math.PI,pitch:.22,fov:84}})[wall]??null;
}
function add(wall,photo,center,length,width,vertical=false,tilt=0,focalY=.5){
 photoDecks.push({id:'photo-deck-'+photoDecks.length,wall,photo,center,length,width,vertical,tilt,focalY,focalX:({23:.68,37:.44,34:.61,35:.67})[photo]??.5});
}
// Closely spaced wall racks, with slightly overlapping horizontal stock.
// Graphic / vertical subjects keep their silhouette; wide scenes run lengthwise.
[37,38,32,23,29,34].forEach((photo,i)=>add('left',photo,[13.577,2.35,-28.24+i*.46],1.72,.40,true,[-1,.7,-.5,.8,-.6,.5][i]));
[40,7,36,20,21,17,25,1].forEach((photo,i)=>add('left',photo,[13.58+i*.052,1.05+i*.355,-24.62],1.82,.41,false,[.5,-.4,.3,-.5,.4,-.3,.5,-.4][i],({40:.78,7:.76,36:.70,20:.48,21:.58,17:.48,25:.51,1:.50})[photo]??.5));
add('left',1,[13.60,3.62,-27.69],1.50,.40,false,-.4,.5);
add('left',25,[13.60,3.62,-26.04],1.50,.40,false,.4,.5);
// Right wall leaves the Contact poster's rectangle completely clear.
[24,11,4,35].forEach((photo,i)=>add('right',photo,[24.012,2.28,-28.30+i*.39],1.72,.35,true,[-.8,.6,-.5,.8][i],.5));
[24,36,17,21,20,25,1].forEach((photo,i)=>add('right',photo,[24.012-i*.048,1.19+i*.39,-26.22],1.40,.40,false,[.4,-.5,.3,-.3,.5,-.4,.3][i],({36:.70,21:.55,20:.48})[photo]??.5));
// Above the Contact poster; separated from its top edge, with no overlap.
add('right',32,[24.012,3.68,-24.60],1.55,.38,false,.6,.43);
// The inside of the front lintel. All boards stay above the open doorway.
[21,1,25,20,17].forEach((photo,i)=>add('front',photo,[14.50+i*2.15,3.70,-23.30],1.80,.44,false,i%2?.4:-.4,({21:.58,20:.48})[photo]??.5));

const W=1.8,H=.46,R=H/2,STRAIGHT=W/2-R;
export function photoDeckModel(d){
 const axes=d.wall==='left'?[[0,0,-1],[0,1,0],[1,0,0]]:d.wall==='right'?[[0,0,1],[0,1,0],[-1,0,0]]:[[-1,0,0],[0,1,0],[0,0,-1]],
 a=(d.vertical?Math.PI/2:0)+d.tilt*Math.PI/180,c=Math.cos(a),s=Math.sin(a),[u,v,n]=axes;
 const localX=u.map((x,i)=>(x*c+v[i]*s)*d.length/W),localY=u.map((x,i)=>(-x*s+v[i]*c)*d.width/H);
 const origin=shopPoint(d.center),worldVector=p=>{const q=shopPoint(d.center.map((x,i)=>x+p[i]));return q.map((x,i)=>x-origin[i]);};
 return new Float32Array([...worldVector(localX),0,...worldVector(localY),0,...worldVector(n),0,...origin,1]);
}
export function photoDeckMesh(){
 const data=[];
 function tri(a,b,c,f){const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],length=Math.hypot(...n);if(length<1e-10)return;for(const p of[a,b,c])data.push(...p,...n.map(x=>x/length),p[0]/W+.5,p[1]/H+.5,f);}
 const height=x=>Math.abs(x)<=STRAIGHT?R:Math.sqrt(Math.max(0,R*R-(Math.abs(x)-STRAIGHT)**2));
 const point=(x,y,back=false)=>[x,y,.055*Math.pow(Math.max(0,(Math.abs(x)-.57)/.33),2)+.010*(y/R)**2-(back?.035:0)];
 const outline=[];
 for(let i=0;i<=40;i++){
  const x=-W/2+W*i/40,h=height(x);outline.push(point(x,h));
  if(i===40)continue;
  const X=-W/2+W*(i+1)/40,Y=height(X);
  for(let j=0;j<4;j++){
   const y=-h+2*h*j/4,z=-h+2*h*(j+1)/4,yy=-Y+2*Y*j/4,zz=-Y+2*Y*(j+1)/4;
   tri(point(x,y),point(X,yy),point(X,zz),1);tri(point(x,y),point(X,zz),point(x,z),1);
   tri(point(x,y,true),point(X,zz,true),point(X,yy,true),0);tri(point(x,y,true),point(x,z,true),point(X,zz,true),0);
  }
 }
 for(let i=40;i>=0;i--){const x=-W/2+W*i/40;outline.push(point(x,-height(x)));}
 for(let i=0;i<outline.length;i++)for(let layer=0;layer<5;layer++){
  const a=outline[i],b=outline[(i+1)%outline.length],p=(v,l)=>[v[0],v[1],v[2]-.035*l/5],f=layer%2?.72:.40;
  tri(p(a,layer),p(a,layer+1),p(b,layer+1),f);tri(p(a,layer),p(b,layer+1),p(b,layer),f);
 }
 // Two small mounting pegs seated into the actual board back, not a floating stand.
 const mounts=geometry();
 for(const x of[-.52,.52])mounts.tube([x,0,-.085],[x,0,-.018],.014,.014,'#403f34',7);
 for(let i=0;i<mounts.data.length;i+=9){const p=mounts.data.slice(i,i+3),n=mounts.data.slice(i+3,i+6);data.push(...p,...n,p[0]/W+.5,p[1]/H+.5,.12);}
 return data;
}

export function makePhotoDeckExport(){
 const mesh=photoDeckMesh(),out=[];
 for(const d of photoDecks){const m=photoDeckModel(d);for(let i=0;i<mesh.length;i+=9){const p=mesh.slice(i,i+3),n=mesh.slice(i+3,i+6),q=[0,1,2].map(j=>m[j]*p[0]+m[4+j]*p[1]+m[8+j]*p[2]+m[12+j]),nn=[0,1,2].map(j=>m[j]*n[0]+m[4+j]*n[1]+m[8+j]*n[2]),length=Math.hypot(...nn),color=mesh[i+8]>.9?[.73,.66,.50]:[.48,.36,.23];out.push(...q,...nn.map(x=>x/length),...color);}}
 return out;
}

export function createPhotoDecks(gl,{shader,wake,sourceDeck=null}){
 const source=sourceDeck?Array.from(sourceDeck,(v,i)=>i%9===0?v*1.8/2.82:i%9===1?v*.46/.74:i%9===2?v*1.8/2.82+.11:v):photoDeckMesh(),buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(source),gl.STATIC_DRAW);
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec3 position;attribute vec3 normal;attribute vec2 uv;attribute float face;uniform mat4 vp,model;varying vec2 texcoord;varying vec3 n;varying float f;void main(){texcoord=uv;n=normalize(mat3(model)*normal);f=face;gl_Position=vp*model*vec4(position,1.);}'));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D photograph;varying vec2 texcoord;varying vec3 n;varying float f;void main(){vec3 color=f>.9?texture2D(photograph,texcoord).rgb:mix(vec3(.22,.18,.12),vec3(.74,.57,.34),f);float light=.82+.14*max(dot(normalize(n),normalize(vec3(-.68,.53,.32))),0.);gl_FragColor=vec4(color*vec3(light,light*.99,light*.94),1.);}'));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const attrs=['position','normal','uv','face'].map(k=>gl.getAttribLocation(program,k)),uniforms=Object.fromEntries(['vp','model','photograph'].map(k=>[k,gl.getUniformLocation(program,k)]));
 let requested=false,loaded=0,failed=0;
 const textures=photoDecks.map((d,i)=>{
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([[91,115,107],[169,141,97],[115,103,96]][i%3].concat(255)));return t;
 });
 const models=photoDecks.map(photoDeckModel);
 function requestPhotos(){
  if(requested)return;requested=true;
  photoDecks.forEach((d,i)=>{
   const image=new Image();image.onload=()=>{
    const art=document.createElement('canvas');art.width=1024;art.height=256;const ctx=art.getContext('2d');
    let face=art,fc=ctx;
    if(d.vertical){face=document.createElement('canvas');face.width=256;face.height=1024;fc=face.getContext('2d');}
    const w=face.width,h=face.height,inset=!d.vertical&&[8,22,39].includes(d.photo),drawX=inset?237:0,drawW=inset?550:w;
    if(inset){fc.fillStyle=d.photo===8?'#c5a15c':'#365a52';fc.fillRect(0,0,w,h);fc.fillStyle='#e4d4a4';fc.fillRect(drawX-5,0,drawW+10,h);fc.fillStyle='#ead9a640';for(const x of[68,948])fc.fillRect(x,20,5,h-40);}
    const scale=Math.max(drawW/image.width,h/image.height),sw=drawW/scale,sh=h/scale,sy=Math.max(0,Math.min(image.height-sh,(image.height-sh)*d.focalY));
    const sx=Math.max(0,Math.min(image.width-sw,(image.width-sw)*d.focalX));
    fc.drawImage(image,sx,sy,sw,sh,drawX,0,drawW,h);
    if(d.vertical){ctx.save();ctx.translate(512,128);ctx.rotate(Math.PI/2);ctx.drawImage(face,-128,-512);ctx.restore();}
    // Bare-deck truck holes and a thin print border stay physical, not UI cues.
    ctx.strokeStyle='#dfd2aa90';ctx.lineWidth=3;ctx.strokeRect(8,8,1008,240);
    for(const x of[177,847])for(const dx of[-12,12])for(const y of[100,156]){ctx.beginPath();ctx.arc(x+dx,y,3.4,0,Math.PI*2);ctx.fillStyle='#202c28';ctx.fill();}
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    loaded++;wake();
   };image.onerror=()=>{failed++;wake();};image.src='assets/photo-decks/photo-'+String(d.photo).padStart(2,'0')+'.jpg';
  });
 }
 return{render(vp,p){
  if(p<.55)return;requestPhotos();gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,[3,3,2,1][i],gl.FLOAT,false,36,[0,12,24,32][i]);});gl.uniformMatrix4fv(uniforms.vp,false,vp);gl.uniform1i(uniforms.photograph,0);gl.activeTexture(gl.TEXTURE0);
  for(let i=0;i<photoDecks.length;i++){gl.uniformMatrix4fv(uniforms.model,false,models[i]);gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.drawArrays(gl.TRIANGLES,0,source.length/9);}attrs.forEach(a=>gl.disableVertexAttribArray(a));
 },get state(){return{decorativeDecks:photoDecks.length,loaded,failed,interactive:false};}};
}
