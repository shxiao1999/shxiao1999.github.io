import {createOwnerSurfaces,bottleLabelCorners} from './owner-surfaces.js';
import {loadBlenderScene,createSyncedPrints} from './blender-sync.js?v=user-sync-1';
import {loadImportedBoard,createCompleteBoard} from './imported-board.js?v=user-sync-1';
import {coverRig,interiorDuration,exteriorDuration,readingDrift,readingSpeed} from './ride-feel.js?v=user-sync-1';
import {createPhotoDecks,photoDeckReview} from './photo-decks.js?v=user-sync-1';
import {fragmentSource,createSky,timeOfRoute} from './comic-light.js?v=user-sync-1';
import {createSunShadow,sunDirection} from './lighting.js?v=user-sync-1';
import {createStreetPrints} from './street-prints.js?v=user-sync-1';
import {createShopGraphics} from './shop-graphics.js?v=user-sync-1';
import {WheelIntent,coverLook,createObservation} from './observation.js?v=user-sync-1';
import {posterCorners} from './interior.js?v=user-sync-1';
import {createInterior} from './interior.js?v=user-sync-1';
import {interiorPose} from './interior-route.js?v=user-sync-1';
import {geometry} from './scene.js?v=user-sync-1';
import {createWorkWall} from './work-wall.js?v=user-sync-1';
import {makeScene,makeBottle,makeRoadMarks,makeGlazing,shopPoint} from './scene.js?v=user-sync-1';
import {clamp,smooth,lerp,route,about,kickState,stage,phases,wheelDestination} from './ride.js?v=user-sync-1';
const canvas=document.querySelector('#world'),gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
if(!gl){document.querySelector('#fallback').hidden=false;throw Error('WebGL unavailable')}
let frameDraws=0,frameTriangles=0;const nativeDraw=gl.drawArrays.bind(gl);gl.drawArrays=(mode,first,count)=>{frameDraws++;if(mode===gl.TRIANGLES)frameTriangles+=count/3;nativeDraw(mode,first,count);};
const vertex=`attribute vec3 aPos;attribute vec3 aNormal;attribute vec3 aColor;attribute vec2 aWind;uniform float uClock,uWindGain;uniform mat4 uVP;uniform mat4 uModel;varying vec3 vColor;varying vec3 vNormal;varying vec3 vPosition;void main(){vec4 p=uModel*vec4(aPos,1.);float wind=uClock*.65+aWind.y;vec2 sway=vec2(sin(wind)+.35*sin(wind*1.73),.65*cos(wind*.83))*.22*aWind.x*uWindGain;p.xz+=sway;vPosition=p.xyz;vNormal=mat3(uModel)*aNormal;vColor=aColor;gl_Position=uVP*p;}`;
const derivatives=!!gl.getExtension('OES_standard_derivatives'),fragment=fragmentSource(derivatives);
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const loc=Object.fromEntries(['uVP','uModel','uEye','uEmissive','uFlow','uClock','uGround','uGlass','uAlpha','uTwilight','uLightVP','uShadow','uShadowPixel','uSunDirection'].map(k=>[k,gl.getUniformLocation(program,k)])),attrs=['aPos','aNormal','aColor'].map(k=>gl.getAttribLocation(program,k));
function mesh(data){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data instanceof Float32Array?data:new Float32Array(data),gl.STATIC_DRAW);return{b,count:data.length/9}}
const synced=await loadBlenderScene();
const windResponse=await fetch(typeof DecompressionStream==='function'?'assets/runtime/scene/palm-wind.bin.gz':'assets/blender-sync/palm-wind.bin');let palmWind=new Float32Array(await(typeof DecompressionStream==='function'?new Response(windResponse.body.pipeThrough(new DecompressionStream('gzip'))):windResponse).arrayBuffer());
const suppliedBoard=await loadImportedBoard();suppliedBoard.complete=synced.complete;
const originalFloatCount=synced.environment.length;
// Copy directly between packed arrays instead of expanding the street into JS numbers.
let paintCount=0;const isRoadPaint=(data,i)=>[0,9,18].every(j=>Math.abs(data[i+j])<.2&&data[i+j+1]<.05&&Math.abs(data[i+j+6]-214/255)<.001&&Math.abs(data[i+j+7]-172/255)<.001);
for(let i=0;i<originalFloatCount;i+=27)if(isRoadPaint(synced.environment,i))paintCount+=27;
let environmentData=new Float32Array(originalFloatCount-paintCount),environmentWind=new Float32Array(environmentData.length/9*2);
const roadPaintData=new Float32Array(paintCount),roadPaintTopData=[];
let sceneOffset=0,paintOffset=0;
for(let i=0;i<originalFloatCount;i+=27){const tri=synced.environment.subarray(i,i+27);if(isRoadPaint(synced.environment,i)){roadPaintData.set(tri,paintOffset);paintOffset+=27;}else{environmentData.set(tri,sceneOffset);environmentWind.set(palmWind.subarray(i/9*2,i/9*2+6),sceneOffset/9*2);sceneOffset+=27;}}
for(let i=0;i<roadPaintData.length;i+=27)if(roadPaintData[i+4]>.9)roadPaintTopData.push(...roadPaintData.slice(i,i+27));
// Retire the old cream paper face beneath the owner-designed label.
for(let i=0;i<synced.bottle.length;i+=9){if(Math.abs(synced.bottle[i+6]-.902)<.002&&Math.abs(synced.bottle[i+7]-.824)<.002&&Math.abs(synced.bottle[i+8]-.647)<.002)synced.bottle.set([.153,.392,.494],i+6);}
const scene=mesh(environmentData),roadPaint=mesh(roadPaintData),roadPaintTop=mesh(roadPaintTopData),bottle=mesh(synced.bottle),marks=mesh(makeRoadMarks()),glazing=mesh(makeGlazing());
const windAttr=gl.getAttribLocation(program,'aWind'),windGain=gl.getUniformLocation(program,'uWindGain');scene.wind=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,scene.wind);gl.bufferData(gl.ARRAY_BUFFER,environmentWind,gl.STATIC_DRAW);
const completeBoard=await createCompleteBoard(gl,{shader,data:suppliedBoard.complete});
const syncedPrints=await createSyncedPrints(gl,{shader,scene:synced});
const ownerSurfaces=await createOwnerSurfaces(gl,{shader});
const sky=await createSky(gl,shader),streetPrints=createStreetPrints(gl,{shader,shopPoint}),shopGraphics=createShopGraphics(gl,{shader,shopPoint});
// Scene-only depth of field: render the environment first, blur its texture,
// then draw the hand and bottle sharply over it.
const focusProgram=gl.createProgram();
gl.attachShader(focusProgram,shader(gl.VERTEX_SHADER,'attribute vec2 aPoint;varying vec2 uv;void main(){uv=aPoint*.5+.5;gl_Position=vec4(aPoint,0.,1.);}'));
gl.attachShader(focusProgram,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 uv;uniform sampler2D image;uniform vec2 pixel;uniform float radius;void main(){vec2 d=pixel*radius;vec4 c=texture2D(image,uv)*.2; c+=texture2D(image,uv+vec2(d.x,0.))*.12; c+=texture2D(image,uv-vec2(d.x,0.))*.12;c+=texture2D(image,uv+vec2(0.,d.y))*.12;c+=texture2D(image,uv-vec2(0.,d.y))*.12;c+=texture2D(image,uv+d)*.08;c+=texture2D(image,uv-d)*.08;c+=texture2D(image,uv+vec2(d.x,-d.y))*.08;c+=texture2D(image,uv+vec2(-d.x,d.y))*.08;gl_FragColor=c;}'));
gl.linkProgram(focusProgram);if(!gl.getProgramParameter(focusProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(focusProgram));
const focusAttr=gl.getAttribLocation(focusProgram,'aPoint'),focusLoc=Object.fromEntries(['image','pixel','radius'].map(k=>[k,gl.getUniformLocation(focusProgram,k)]));
const focusQuad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,focusQuad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
const focusTarget=gl.createFramebuffer(),focusTexture=gl.createTexture(),focusDepth=gl.createRenderbuffer();let focusWidth=0,focusHeight=0;
function beginEnvironment(){if(focusWidth!==canvas.width||focusHeight!==canvas.height){focusWidth=canvas.width;focusHeight=canvas.height;gl.bindTexture(gl.TEXTURE_2D,focusTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,focusWidth,focusHeight,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.bindRenderbuffer(gl.RENDERBUFFER,focusDepth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,focusWidth,focusHeight);gl.bindFramebuffer(gl.FRAMEBUFFER,focusTarget);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,focusTexture,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,focusDepth);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Environment focus target incomplete');}gl.bindFramebuffer(gl.FRAMEBUFFER,focusTarget);}
function compositeEnvironment(amount){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(focusProgram);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindBuffer(gl.ARRAY_BUFFER,focusQuad);attrs.forEach(a=>gl.disableVertexAttribArray(a));gl.enableVertexAttribArray(focusAttr);gl.vertexAttribPointer(focusAttr,2,gl.FLOAT,false,0,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,focusTexture);gl.uniform1i(focusLoc.image,0);gl.uniform2f(focusLoc.pixel,1/focusWidth,1/focusHeight);gl.uniform1f(focusLoc.radius,amount*2.2*Math.min(devicePixelRatio,1.75));gl.drawArrays(gl.TRIANGLES,0,6);gl.disableVertexAttribArray(focusAttr);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.useProgram(program);}
const identity=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function multiply(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o}
function transform(x,y,z,ry=0,rx=0,scale=1){const c=Math.cos(ry),s=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx);return new Float32Array([c*scale,0,-s*scale,0,s*sx*scale,cx*scale,c*sx*scale,0,s*cx*scale,-sx*scale,c*cx*scale,0,x,y,z,1])}
function point(m,v){return[0,1,2].map(r=>m[r]*v[0]+m[4+r]*v[1]+m[8+r]*v[2]+m[12+r])}
const sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function lookAt(eye,target,roll=0){const z=unit(sub(eye,target)),up=[Math.sin(roll),Math.cos(roll),0],x=unit(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function perspective(fov,aspect,near=.12,far=220){const f=1/Math.tan(fov/2),nf=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0])}
function draw(m,model=identity(),emissive=0,ground=0,glass=0,alpha=1){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12)});if(m.wind){gl.bindBuffer(gl.ARRAY_BUFFER,m.wind);gl.enableVertexAttribArray(windAttr);gl.vertexAttribPointer(windAttr,2,gl.FLOAT,false,8,0);}else{gl.disableVertexAttribArray(windAttr);gl.vertexAttrib2f(windAttr,0,0);}gl.uniformMatrix4fv(loc.uModel,false,model);gl.uniform1f(loc.uEmissive,emissive);gl.uniform1f(loc.uGround,ground);gl.uniform1f(loc.uGlass,glass);gl.uniform1f(loc.uAlpha,alpha);gl.drawArrays(gl.TRIANGLES,0,m.count)}
let pushAt=-100,readingDistance=0;
let targetP=0,p=0,mouseX=0,mouseY=0,mx=0,my=0,lang='en',motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,clock=0,velocity=.4,travel=0,last=0,motionGain=motion?1:0,latest={},completedCycles=0;
let aboutZoomOpen=false;
const ending=document.createElement('section');ending.id='rideEnding';ending.setAttribute('aria-label','See You Around');ending.hidden=true;ending.innerHTML='<h1>See You Around</h1>';document.body.append(ending);

const coverIntro=document.createElement('div');coverIntro.id='coverIntro';coverIntro.innerHTML='<img class="intro-logo" src="assets/tags/cover-logo.webp" alt="SHXIAO"><img class="intro-signature" src="assets/tag.png" alt="SHXIAO signature">';document.body.append(coverIntro);
await Promise.all([...coverIntro.querySelectorAll('img')].map(img=>img.decode()));
let introStarted=null;
const routeNav=[...document.querySelectorAll('#menu [data-section]')];let activeNavSection='';
routeNav.forEach(button=>button.style.setProperty('--route-stop',`${Number(button.dataset.stop)/phases.end*100}%`));
const label=document.querySelector('#bottleLabel'),sign=document.querySelector('#shopSign'),speedCanvas=document.querySelector('#speedLines'),ctx=speedCanvas.getContext('2d');let vp=identity();
function resize(){const d=Math.min(devicePixelRatio,matchMedia('(pointer: coarse)').matches?1:1.25);canvas.width=Math.round(innerWidth*d);canvas.height=Math.round(innerHeight*d);gl.viewport(0,0,canvas.width,canvas.height);speedCanvas.width=innerWidth*d;speedCanvas.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0)}addEventListener('resize',resize);resize();gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
const scrollProgress=()=>clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))*phases.end;scrollTo(0,0);targetP=p=0;
addEventListener('scroll',()=>{if(!observation.held&&!aboutZoomOpen)targetP=scrollProgress();wakeScene();},{passive:true});addEventListener('pointermove',e=>{if(wall.isOpen||observation.active)return;if(!motion){mouseX=mouseY=0;return;}if(e.pointerType==='touch')return;mouseX=(e.clientX/innerWidth-.5)*2;mouseY=(e.clientY/innerHeight-.5)*2});document.addEventListener('mouseleave',()=>{mouseX=0;mouseY=0});
function project(v){const q=[...v,1],o=[0,0,0,0];for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[r]+=vp[k*4+r]*q[k];return{x:(o[0]/o[3]*.5+.5)*innerWidth,y:(.5-o[1]/o[3]*.5)*innerHeight,w:o[3]}}
// Planar homography: text follows the label's real four corners in 3D.
function attachLabel(corners){const pts=corners.map(v=>{const q=project(v);return{...q,x:q.x*canvas.clientWidth/innerWidth,y:q.y*canvas.clientHeight/innerHeight};}),w=200,h=293.333,src=[[0,0],[w,0],[w,h],[0,h]],rows=[];for(let i=0;i<4;i++){const[x,y]=src[i],{x:X,y:Y}=pts[i];rows.push([x,y,1,0,0,0,-X*x,-X*y,X],[0,0,0,x,y,1,-Y*x,-Y*y,Y])}for(let c=0;c<8;c++){let pivot=c;for(let r=c+1;r<8;r++)if(Math.abs(rows[r][c])>Math.abs(rows[pivot][c]))pivot=r;[rows[c],rows[pivot]]=[rows[pivot],rows[c]];const n=rows[c][c]||1;for(let k=c;k<9;k++)rows[c][k]/=n;for(let r=0;r<8;r++)if(r!==c){const f=rows[r][c];for(let k=c;k<9;k++)rows[r][k]-=f*rows[c][k]}}const[a,b,c,d,e,f,g,hv]=rows.map(r=>r[8]);label.style.transform=`matrix3d(${a},${d},0,${g},${b},${e},0,${hv},0,0,1,0,${c},${f},0,1)`;return pts;}
const strokes=Array.from({length:13},(_,i)=>({seed:i*.173%1,length:18+(i*13%32),color:i===4?'#ff79b4':i===10?'#80cbd0':'#fff1d1'}));
function drawSpeed(power,distance){ctx.clearRect(0,0,innerWidth,innerHeight);if(power<.015)return;const w=innerWidth,h=innerHeight;for(let i=0;i<strokes.length;i++){const s=strokes[i],side=i%2===0?-1:1,age=(distance*.3+s.seed)%1;const x=w*.5+side*w*(.44+age*.13),y=h*(.48+((i*.31)%1)*.47+age*.06);if(y<h*.77&&side<0&&document.body.classList.contains('menu-open'))continue;const dx=x-w*.5,dy=y-h*.43,len=s.length*(.4+power)*Math.min(w/1100,1.1),norm=Math.hypot(dx,dy);ctx.globalAlpha=power*.65*Math.sin(age*Math.PI);ctx.strokeStyle=s.color;ctx.lineWidth=i%3===0?1.6:1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx/norm*len*.5,y+dy/norm*len*.5-.6);ctx.lineTo(x+dx/norm*len,y+dy/norm*len);ctx.stroke()}ctx.globalAlpha=1;}
const wall=createWorkWall(gl,{identity,multiply,project,deckMesh:suppliedBoard.deck,deckOutline:suppliedBoard.manifest.outline});
const interior=createInterior({project,openExperience:wall.openExperience,isOpen:()=>wall.isOpen});
const intent=new WheelIntent();let navTween,navDestination=null,rafPending=false,renderedFrames=0,frameIntervals=[];
function wakeScene(){if(!rafPending&&!document.hidden){rafPending=true;requestAnimationFrame(frame);}}
document.addEventListener('v5-assets-ready',wakeScene);
let shopPreloadStarted=false;
const observation=createObservation({canvas,isBlocked:()=>wall.isOpen||aboutZoomOpen||returningHome||p>phases.contact+.005,isReading:()=>about(p).raise>.9,pause:()=>{navTween?.kill();navDestination=null;targetP=p;mouseX=mx;mouseY=my;},wake:wakeScene,language:()=>lang});
document.querySelector('#resetView').addEventListener('click',()=>{mouseX=mouseY=0;wakeScene();});
const backgroundDecks={render(){},state:{decorativeDecks:synced.manifest.photos,loaded:synced.manifest.photos,failed:0,interactive:false}};
const photoReview=photoDeckReview(location.search);
const poolReview=new URLSearchParams(location.search).get('model-review')==='pool';
const shadowMesh=mesh(synced.shadow),shadow=createSunShadow(gl,shadowMesh,{shader,lookAt,multiply});gl.deleteBuffer(shadowMesh.b);synced.shadow=null;synced.environment=null;environmentData=null;environmentWind=null;palmWind=null;for(const part of synced.parts)part.data=null;synced.bottle=null;synced.complete=null;suppliedBoard.complete=null;gl.useProgram(program);gl.viewport(0,0,canvas.width,canvas.height);
const paperGeometry=geometry();paperGeometry.box(.5,.5,-.006,1,1,.012,'#d2c3a0');const paperMesh=mesh(paperGeometry.data);
addEventListener('resize',()=>{if(!wall.isOpen)scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p/phases.end);});
function frame(time,schedule=true){if(schedule)rafPending=false;if(wall.isOpen||aboutZoomOpen||document.hidden){last=time;return;}const elapsed=(time-last)/1000,dt=last?Math.max(0,Math.min(elapsed,.05)):.016;last=time;renderedFrames++;frameDraws=frameTriangles=0;if(elapsed>0&&elapsed<1){frameIntervals.push(elapsed*1000);if(frameIntervals.length>180)frameIntervals.shift();}const follow=1-Math.exp(-dt*7);p=targetP;const look=observation.step(dt,!motion);mx=lerp(mx,mouseX,1-Math.exp(-dt*9));my=lerp(my,mouseY,1-Math.exp(-dt*9));motionGain=motion?lerp(motionGain,1,follow):0;clock+=dt*motionGain;const r=route(p),a=about(p),kick=p<.01&&motion?kickState(clock):clock>=pushAt&&clock-pushAt<1.1?kickState(clock-pushAt):{phase:0,kick:0,dip:0,lean:0};
 const coast=1-smooth((p-.18)/.135),approach=.85*smooth((p-.455)/.075)*(1-smooth((p-.75)/.12)),gain=(coast+approach)*motionGain;
 // Reading keeps a slow coast; only the push impulse is suppressed, not travel.
 const readingCoast=readingSpeed(a.raise,motionGain>0)*motionGain;
 velocity+=dt*(kick.kick*3.4-1.05*(velocity-.3));velocity=Math.max(.3,velocity);const speed=velocity*gain+readingCoast;travel+=speed*dt*(look.active?0:1);
 if(p<.16||p>=phases.shop)readingDistance=0;else if(a.raise>.001&&!look.held)readingDistance+=readingCoast*dt;
 const readingAdvance=readingDrift(readingDistance,p);
 const pushGain=.25*motionGain*(1-a.raise*.95)*(p<.985?1:0);
 const microAdvance=(p<.01?0:.07*Math.sin(travel*.55)*gain)+readingAdvance,heading=[Math.sin(r.yaw),0,-Math.cos(r.yaw)];
 const wallOffset=p>.985?wall.cameraOffset:0,wallForward=p>.985?wall.cameraForward:0;
 let eye=[r.x+heading[0]*microAdvance+Math.cos(35*Math.PI/180)*wallOffset+Math.sin(35*Math.PI/180)*wallForward,1.68+r.height-kick.dip*pushGain,r.z+heading[2]*microAdvance+Math.sin(35*Math.PI/180)*wallOffset-Math.cos(35*Math.PI/180)*wallForward],doorWorld=shopPoint([18.8,1.7,-23.1]),shopFocus=smooth((p-.6)/.22),entry=smooth((p-phases.shop)/(1-phases.shop)),focusX=doorWorld[0]+Math.sin(35*Math.PI/180)*entry*7,focusZ=doorWorld[2]-Math.cos(35*Math.PI/180)*entry*7,shopYaw=Math.atan2(focusX-eye[0],eye[2]-focusZ);
 // Once inside, look across the wall instead of suppressing pointer movement.
 // Blend in only at the end of entry; projected labels and hit areas use this same camera.
 const interiorState=interiorPose(p);
 if(p>.025&&!shopPreloadStarted){shopPreloadStarted=true;syncedPrints.preload().catch(e=>console.error('Shop textures',e));wall.preload();}
 const wallLook=innerWidth>700&&matchMedia('(hover: hover) and (pointer: fine)').matches?smooth((p-.965)/.035)*(1-smooth((p-1)/.055)):0;
 let yaw=(wallOffset?r.yaw:lerp(r.yaw,shopYaw,shopFocus)+mx*.045*(1-a.down*.96)*(1-shopFocus*.96))+mx*.24*wallLook,
 pitch=-.018-my*(.024*(1-a.down*.97)*(1-shopFocus*.85)+.085*wallLook)-kick.lean*pushGain;
 let fov=innerWidth<600?70:63;
 if(p>1.055){eye=shopPoint(interiorState.eye);yaw=35*Math.PI/180+interiorState.yaw+mx*.007*interiorState.enter;pitch=interiorState.pitch-my*.004*interiorState.enter;fov=interiorState.fov;}
 const rig=coverRig(p);eye[0]-=heading[0]*rig.setback;eye[2]-=heading[2]*rig.setback;eye[1]+=rig.height;
 if(photoReview){eye=shopPoint(photoReview.eye);yaw=35*Math.PI/180+photoReview.yaw;pitch=photoReview.pitch;fov=photoReview.fov;}
 if(poolReview){eye=[28,10,5];yaw=Math.atan2(-9.5,11);pitch=-Math.atan2(8.5,Math.hypot(9.5,11));fov=54;}
 const cover=coverLook(mx,my);if(p<.18&&!look.active){yaw+=cover.yaw-mx*.045;pitch=cover.pitch;}if(look.active){yaw+=look.x;pitch+=look.y;}
 const forward=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)],side=[Math.cos(yaw),0,Math.sin(yaw)],up=cross(side,forward);
 const view=lookAt(eye,eye.map((v,i)=>v+forward[i]),0);vp=multiply(perspective(Math.PI/180*fov,innerWidth/innerHeight),view);
 const outro=clamp((p-phases.contact-.005)/(phases.end-phases.contact-.005));
 ending.hidden=outro<=0;ending.style.backgroundColor=`rgba(0,0,0,${smooth((outro-.08)/.52)})`;ending.querySelector('h1').style.opacity=String(smooth((outro-.55)/.35));ending.querySelector('h1').style.transform=`translateY(${(1-smooth((outro-.55)/.35))*12}px)`;
 document.body.classList.toggle('ride-ended',outro>0);
 for(const el of document.querySelectorAll('header,footer,#menu'))el.inert=outro>0;
 if(introStarted===null)introStarted=time;const introSeconds=Math.max(0,(time-introStarted)/1000),coverWeight=1-smooth(p/.06);
 coverIntro.hidden=coverWeight===0;coverIntro.querySelector('.intro-logo').style.opacity=String((1-smooth((introSeconds-1)/.7))*coverWeight);coverIntro.querySelector('.intro-signature').style.opacity=String((1-smooth((introSeconds-1)/.7))*coverWeight);
 const rollingAngle=(motion?smooth((introSeconds-1.15)/1.2):1)*Math.PI/2,rollingHeight=1.84*Math.sin(rollingAngle),rollingTopZ=12.4-1.84*Math.cos(rollingAngle);
 const twilight=timeOfRoute(p);const blurred=a.raise>.01;if(blurred)beginEnvironment();else gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.1,.1,.2,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);attrs.forEach(a=>gl.disableVertexAttribArray(a));sky.render({forward,side,up,fov,twilight,cloudTime:clock,aspect:innerWidth/innerHeight});gl.useProgram(program);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shadow.texture);gl.uniform1i(loc.uShadow,1);gl.uniformMatrix4fv(loc.uLightVP,false,shadow.matrix);gl.uniform1f(loc.uShadowPixel,1/shadow.size);gl.uniform3fv(loc.uSunDirection,sunDirection);gl.uniform1f(loc.uTwilight,twilight);gl.uniformMatrix4fv(loc.uVP,false,vp);gl.uniform3fv(loc.uEye,eye);gl.uniform1f(loc.uFlow,travel);gl.uniform1f(loc.uClock,clock);gl.uniform1f(windGain,motion?1:0);draw(scene,identity(),0,1);syncedPrints.render(vp,twilight,p);gl.useProgram(program);
 // Crossfade the existing 3D road paint into periodic local advection during
 // reading. The street / buildings never loop, and the two paint passes do
 // not write depth over one another. Outside About the original paint is exact.
 if(a.raise<=.001)draw(roadPaint,identity(),0,1);else if(a.raise>=.999)draw(roadPaint,transform(0,0,readingDistance%6),0,1);else{gl.depthMask(false);draw(roadPaintTop,identity(),0,1,0,1-a.raise);draw(roadPaintTop,transform(0,0,readingDistance%6),0,1,0,a.raise);gl.depthMask(true);}
 // A periodic 3D scuff strip conveys local coasting without recycling the street.
 draw(marks,transform(0,0,(readingDistance%4)*a.raise));
 const boardModel=transform(r.x+heading[0]*(.12+readingAdvance),.07+r.height,r.z+heading[2]*(.12+readingAdvance),-r.yaw,-kick.lean*pushGain);if(p<.985){completeBoard.render(vp,boardModel,twilight);gl.useProgram(program);}
 const paperModels=interior.render({p,dt,motion,lang});for(const model of paperModels)draw(paperMesh,model);ownerSurfaces.draw(vp,posterCorners(),0);gl.depthMask(false);ownerSurfaces.draw(vp,[[-2.5,.055+rollingHeight,rollingTopZ],[4.5,.055+rollingHeight,rollingTopZ],[4.5,.055,12.4],[-2.5,.055,12.4]],2);gl.depthMask(true);gl.useProgram(program);wall.render({vp,dt,p,motion,lang,observing:look.active});backgroundDecks.render(vp,p);streetPrints.render(vp);shopGraphics.render(vp);gl.useProgram(program);gl.depthMask(false);draw(glazing,identity(),0,0,2);gl.depthMask(true);if(blurred)compositeEnvironment(a.raise);document.body.classList.toggle('interior-reading',p>=.985);
 let labelCorners=[];
 if(a.raise>.001){const distance=innerWidth<600?1.12:1.08,offset=innerWidth<600?.08:.21,pos=eye.map((v,i)=>v+forward[i]*distance+side[i]*offset+up[i]*(-.08-(1-a.raise)*1.3)),model=transform(...pos,-yaw,pitch,.57);draw(bottle,model,.06,0,1);ownerSurfaces.draw(vp,bottleLabelCorners,1,model);gl.useProgram(program);labelCorners=attachLabel(bottleLabelCorners.map(v=>point(model,v)));label.style.opacity='1';label.style.pointerEvents=a.raise>.98?'auto':'none';}else{label.style.opacity='0';label.style.pointerEvents='none';}
 const q=project(shopPoint([18.8,3.78,-22.9]));sign.style.left=q.x+'px';sign.style.top=q.y+'px';sign.style.opacity=q.w>0&&q.x>0&&q.x<innerWidth?String(smooth((p-.55)/.12)):0;sign.style.transform=`translate(-50%,-50%) scale(${clamp(5/q.w,.2,1.7)})`;
 drawSpeed(clamp((velocity-.55)*.55)*gain*(.45+.55*kick.kick),travel);
 const progressBounds=[0,.55,1.17,1.46,phases.end];
 const progressRegion=p<.55?0:p<1.17?1:p<1.46?2:3;
 const progressFraction=clamp((p-progressBounds[progressRegion])/(progressBounds[progressRegion+1]-progressBounds[progressRegion]));
 document.querySelector('#progress').style.width=(progressRegion+progressFraction)*25+'%';
 const navSection=p<=.012||p>1.605?'':['about','projects','experience','contact'][progressRegion];
 if(navSection!==activeNavSection){activeNavSection=navSection;routeNav.forEach(button=>{const active=button.dataset.section===navSection;button.classList.toggle('current',active);if(active)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});}
document.body.classList.toggle('away',p>.12);
 latest={blenderSync:{revision:synced.manifest.revision,staticTriangles:synced.manifest.staticTriangles,texturedParts:synced.manifest.parts.length,handAndBottleTriangles:synced.manifest.bottleTriangles,handRevision:synced.manifest.handRevision},importedBoard:{completeTriangles:60640,deckTriangles:5824,hardwareInStore:false},revision:'user-sync-1',renderedFrames,performance:{meanFrameMs:frameIntervals.reduce((a,b)=>a+b,0)/Math.max(1,frameIntervals.length),staticTriangles:scene.count/3,submittedTriangles:frameTriangles,drawCalls:frameDraws,dpr:canvas.width/innerWidth,shadowSize:shadow.size},twilight,backgroundDecks:backgroundDecks.state,navigation:{destination:navDestination,active:!!navTween?.isActive()},readingAdvance,observation:{...look,touchMode:observation.touchMode},progress:p,target:targetP,camera:{...r,eye,yaw,pitch,pitchDegrees:pitch*180/Math.PI},about:a,speed,readingDistance,backgroundBlur:a.raise,kick:kick.kick,cycle:kick.phase,completedCycles,flow:travel,motion,language:lang,labelCorners,boardNose:project(point(boardModel,[0,.051272,-.455])),door:project(shopPoint([18.8,1.7,-23.1])),vertices:originalFloatCount/9,roadFlowPhase:readingDistance%6,interior:{section:interiorState.section,eyeLocal:interiorState.eye,activeTicket:interior.active,tableInteractive:interiorState.tableInteractive,contactInteractive:interiorState.contactInteractive}};canvas.dataset.rideState=JSON.stringify(latest);if(schedule&&((p<.985&&motion)||(p<.012&&introSeconds<2.5)||navTween?.isActive()||look.moving||look.held||Math.abs(mouseX-mx)+Math.abs(mouseY-my)>.002))wakeScene()}wakeScene();
addEventListener('visibilitychange',()=>{last=performance.now();wakeScene();});
document.addEventListener('pointermove',wakeScene,{passive:true});document.querySelector('#workDialog').addEventListener('close',wakeScene);
function go(v,duration){
 if(v===0&&p>=phases.end-.005){returnHome();return;}
 const from=p,interiorSeconds=interiorDuration(from,v),exteriorSeconds=exteriorDuration(from,v);
 navTween?.kill();navDestination=v;mouseX=mouseY=0;observation.center();
 // The reading plateau is visually identical; consume it without dead scrolling.
 if(about(p).reading&&v>phases.about){p=targetP=.455;scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p/phases.end);}
 const end=(document.documentElement.scrollHeight-innerHeight)*v/phases.end,obj={y:scrollY};
 document.body.classList.remove('menu-open');document.querySelector('#menuToggle').setAttribute('aria-expanded','false');
 // One gesture owns one journey; inertia cannot consume the next stop.
 intent.latch({boundary:true,direction:Math.sign(v-from)||1});
 duration??=exteriorSeconds??interiorSeconds??1.10;
 if(window.gsap&&motion)navTween=gsap.to(obj,{y:end,duration,ease:exteriorSeconds!==null?'sine.inOut':interiorSeconds!==null?'none':'power1.inOut',onUpdate:()=>{scrollTo(0,obj.y);targetP=scrollProgress();wakeScene();},onComplete:()=>{targetP=p=v;navDestination=null;intent.settle(performance.now());wakeScene();}});
 else{scrollTo(0,end);targetP=p=v;navDestination=null;intent.settle(performance.now());wakeScene();}
 wakeScene();
}
function jump(v){document.documentElement.dataset.sceneTransitioning='true';
 const update=()=>{navTween?.kill();navDestination=null;intent.locked=false;observation.center();scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*v/phases.end);p=targetP=v;document.body.classList.remove('menu-open');document.querySelector('#menuToggle').setAttribute('aria-expanded','false');if(v===phases.about){intent.latch();intent.settle(performance.now());const flow=new URLSearchParams(location.search).get('read-flow');if(flow!==null&&Number.isFinite(Number(flow)))readingDistance=clamp(Number(flow),0,1000);}frame(performance.now(),false);wakeScene();};
 if(document.startViewTransition&&motion){const t=document.startViewTransition(update);t.finished.finally(()=>document.documentElement.dataset.sceneTransitioning='false');}else{update();document.documentElement.dataset.sceneTransitioning='false';}
}
document.addEventListener('v5-work-open',()=>{navTween?.kill();navDestination=null;targetP=p;intent.settle(performance.now());scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p/phases.end);});
let returningHome=false;
async function returnHome(){
 if(returningHome)return;returningHome=true;navTween?.kill();
 const reset=()=>{introStarted=null;scrollTo(0,0);p=targetP=0;pushAt=-100;readingDistance=0;observation.center();mouseX=mouseY=mx=my=0;document.body.classList.remove('away','menu-open');document.querySelector('#menuToggle').setAttribute('aria-expanded','true');};
 try{
  if(!motion){reset();return;}
  if(document.startViewTransition){
   const transition=document.startViewTransition(()=>{reset();frame(performance.now(),false);});
   await transition.finished.catch(()=>{});
  }else{
   const fade=document.body.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'});await fade.finished;reset();fade.cancel();
   await document.body.animate([{opacity:0},{opacity:1}],{duration:250}).finished;
  }
 }finally{returningHome=false;wakeScene();}
}
addEventListener('wheel',e=>{
 if(aboutZoomOpen){e.preventDefault();return;}
 if(wall.isOpen||e.target.closest('dialog,textarea,select')||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
 e.preventDefault();if(returningHome||observation.held)return;
 const now=performance.now();if(!intent.accept({deltaY:e.deltaY,deltaMode:e.deltaMode,time:now}))return;
 if(observation.active)observation.center();
 if(navTween?.isActive()){
  // Reverse immediately. During a forward About approach, keep the reading latch.
  if((navDestination-p)*e.deltaY>0)return;
  navTween.kill();navDestination=null;
 }
 const destination=wheelDestination(p,e.deltaY);if(destination===p)return;
 if(p<.985&&destination<=1){pushAt=clock;completedCycles++;}else pushAt=-100;
 go(destination);
},{passive:false});
let touchStart=null;
addEventListener('touchstart',e=>{if(e.touches.length!==1||observation.touchMode||wall.isOpen||e.target.closest('button,a,dialog'))return;touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
addEventListener('touchmove',e=>{if(touchStart&&!observation.touchMode&&e.touches.length===1)e.preventDefault();},{passive:false});
addEventListener('touchend',e=>{if(!touchStart||observation.touchMode||wall.isOpen)return;const dy=touchStart.y-e.changedTouches[0].clientY,dx=touchStart.x-e.changedTouches[0].clientX;touchStart=null;if(Math.abs(dy)<35||Math.abs(dx)>Math.abs(dy))return;if(navTween?.isActive())return;intent.locked=false;go(wheelDestination(p,dy));},{passive:true});
addEventListener('keydown',e=>{if(aboutZoomOpen||wall.isOpen||observation.held||e.target.closest('button,a,input,textarea,select'))return;if(['ArrowDown','PageDown','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();if(e.repeat||navTween?.isActive())return;intent.locked=false;go(wheelDestination(p,/Down/.test(e.key)?1:-1));}});
document.querySelectorAll('[data-stop]').forEach(b=>b.addEventListener('click',()=>jump(phases[{about:'about',projects:'inside',experience:'experience',contact:'contact'}[b.dataset.section]])));document.querySelector('#top').onclick=returnHome;document.querySelector('#menuToggle').onclick=()=>{const open=document.body.classList.toggle('menu-open');document.querySelector('#menuToggle').setAttribute('aria-expanded',String(open))};
let noticeTimer;function notice(en,zh){const el=document.querySelector('#notice');el.textContent=lang==='en'?en:zh;el.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('show'),3500)}document.querySelectorAll('[data-later]').forEach(b=>b.onclick=()=>notice('Experience and contact will be added in the next shop pass.','经历桌面与联系海报将在后续店内阶段加入。'));
function updateMotion(){}
document.querySelector('#language').onclick=()=>{lang=lang==='en'?'zh':'en';document.documentElement.lang=lang==='en'?'en':'zh-CN';document.querySelectorAll('[data-en]').forEach(e=>e.textContent=e.dataset[lang]);const b=document.querySelector('#language');b.setAttribute('aria-label',lang==='en'?'Switch to Chinese':'\u5207\u6362\u82f1\u6587');b.querySelector('span').textContent=lang==='en'?'EN':'\u4e2d';b.animate?.([{transform:'rotateY(0deg)'},{transform:'rotateY(90deg)'},{transform:'rotateY(0deg)'}],{duration:motion?420:0});updateMotion();wakeScene()};
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{motion=!e.matches;updateMotion()});window.v5={get state(){return latest},go,jump,project};

document.documentElement.dataset.sceneTransitioning='false';document.querySelector('#sceneLoading')?.setAttribute('hidden','');
const review=new URLSearchParams(location.search).get('review');if(review){const stops={about:phases.about,sunset:.18,blue:.72,door:.82,inside:1,experience:1.33,contact:1.6,ending:phases.end,cover:0};if(review in stops)jump(stops[review]);}

if(photoReview)jump(1.1);
if(poolReview)jump(.72);

const aboutZoom=document.createElement('dialog');aboutZoom.id='aboutZoom';
aboutZoom.innerHTML='<button type="button" aria-label="Close enlarged About Me"><img src="assets/about/owner-label.webp" alt="About Me — Yuqing Xiao"><span>Click to close · 点击收起 · Esc</span></button>';
document.body.append(aboutZoom);
label.setAttribute('role','button');label.tabIndex=0;label.setAttribute('aria-label','Enlarge About Me / 点击放大');label.setAttribute('aria-haspopup','dialog');
function openAboutZoom(){if(about(p).raise<.98||aboutZoomOpen)return;document.dispatchEvent(new CustomEvent('v5-work-open'));aboutZoomOpen=true;aboutZoom.showModal();}
function closeAboutZoom(){if(aboutZoom.open)aboutZoom.close();}
label.addEventListener('click',openAboutZoom);label.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openAboutZoom();}});
aboutZoom.addEventListener('click',closeAboutZoom);
aboutZoom.addEventListener('close',()=>{aboutZoomOpen=false;intent.locked=false;intent.last=-Infinity;intent.lastAccepted=-Infinity;last=performance.now();label.focus({preventScroll:true});wakeScene();});

document.addEventListener('v5-cv-open',()=>{aboutZoomOpen=true;});
document.addEventListener('v5-cv-close',()=>{aboutZoomOpen=false;intent.locked=false;intent.last=-Infinity;intent.lastAccepted=-Infinity;last=performance.now();wakeScene();});
