import {smooth} from './ride.js?v=user-sync-1';
export const timeOfRoute=p=>smooth((p-.44)/.38);
export const fragmentSource=(derivatives)=>`${derivatives?'#extension GL_OES_standard_derivatives : enable':''}
precision highp float;
varying vec3 vColor,vNormal,vPosition;
uniform vec3 uEye,uSunDirection;uniform float uEmissive,uFlow,uClock,uGround,uGlass,uTwilight,uAlpha;
uniform mat4 uLightVP;uniform sampler2D uShadow;uniform float uShadowPixel;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 shopLocal(vec3 p){vec2 q=p.xz-vec2(15.,-18.);return vec3(18.8+.819152*q.x+.573576*q.y,p.y,-23.1-.573576*q.x+.819152*q.y);}
float stripe(float v,float width){float aa=${derivatives?'max(fwidth(v),.008)':'.12'};return 1.-smoothstep(width-aa,width+aa,abs(fract(v)-.5));}
float visibility(vec3 n){vec4 q=uLightVP*vec4(vPosition,1.);vec3 p=q.xyz*.5+.5;
 if(p.x<.002||p.x>.998||p.y<.002||p.y>.998||p.z>1.)return 1.;
 float bias=.0025+.002*(1.-max(dot(n,uSunDirection),0.)),sum=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec4 d=texture2D(uShadow,p.xy+vec2(float(x),float(y))*uShadowPixel);sum+=step(p.z-bias,dot(d,vec4(1.,1./255.,1./65025.,1./16581375.)));}return sum/9.;}
vec3 lamp(vec3 p,vec3 n,vec3 source,float strength){vec3 L=source-p;float d=dot(L,L);if(d>45.)return vec3(0.);return vec3(1.,.53,.20)*max(dot(n,normalize(L)),0.)*strength*(1.-smoothstep(30.,45.,d))/(1.+d*1.5);}
void main(){
 vec3 n=normalize(vNormal),base=vColor,P=vPosition,local=shopLocal(P),ln=vec3(.819152*n.x+.573576*n.z,n.y,-.573576*n.x+.819152*n.z);
 float distance=length(P-uEye),inside=step(13.45,local.x)*step(local.x,24.18)*step(-28.8,local.z)*step(local.z,-23.15)*step(P.y,4.4);
 vec2 surface=abs(n.y)>.75?P.xz:abs(n.x)>abs(n.z)?P.zy:P.xy;
 if(inside>.5)surface=abs(n.y)>.75?local.xz:abs(ln.x)>.7?local.zy:local.xy;
 float nearDetail=1.-smoothstep(9.,35.,distance);
 float brown=step(base.b*1.30,base.r)*step(base.g*1.08,base.r)*step(base.r,.88)*step(.23,base.r);
 float metal=step(abs(base.r-base.b),.085)*step(base.r,.68);
 // Surface-space print: derivatives fade strokes before they alias. No clock
 // or screen-space noise drives the paper / wood / wall patterns.
 float grain=stripe(surface.y*34.+sin(surface.x*2.)*.18,.14);
 base*=1.-brown*grain*.11*nearDetail*uGround;
 float sun=max(dot(n,uSunDirection),0.),shadow=uGround>.5?visibility(n):1.;
 float band=smoothstep(.12,.24,sun)*.45+smoothstep(.57,.69,sun)*.55;
 vec3 ambient=mix(vec3(.46,.34,.61),vec3(.20,.27,.58),uTwilight),key=mix(vec3(1.10,.58,.28),vec3(.28,.34,.65),uTwilight);
 vec3 light=ambient+key*band*shadow*(1.-inside*.68)+vec3(.10,.13,.20)*max(n.y,0.);
 if(inside>.5){light=vec3(.38,.34,.43)+lamp(local,ln,vec3(15.,3.055,-25.5),2.4)+lamp(local,ln,vec3(18.8,3.055,-25.5),2.4)+lamp(local,ln,vec3(22.6,3.055,-25.5),2.4);}
 else{
  for(int i=0;i<5;i++)light+=lamp(P,n,vec3(-6.,4.05,30.-float(i)*20.),1.25);
  for(int i=0;i<3;i++){float z=39.-float(i)*12.;light+=lamp(P,n,vec3(6.0,2.67,z),1.5);light+=lamp(P,n,vec3(8.6,2.97,z-2.5),2.4)+lamp(P,n,vec3(8.6,2.97,z+2.5),2.4);}
  for(int i=0;i<3;i++){float z=-40.-float(i)*12.;light+=lamp(P,n,vec3(6.,2.67,z),1.5)+lamp(P,n,vec3(8.6,2.97,z),2.8);}
  // Shop doorway owns a warm field that reaches the ramp and jambs.
  light+=lamp(local,ln,vec3(18.8,2.8,-23.8),2.1)+lamp(local,ln,vec3(10.8,2.97,-25.0),2.8)+lamp(local,ln,vec3(27.3,2.97,-25.0),2.8);
 }
 vec3 color=base*light;
 float shade=(1.-band*shadow)*.60;
 float inkFade=nearDetail*uGround;vec2 uv=surface*19.;float aa=${derivatives?'max(length(fwidth(uv)),.02)':'.23'};
 inkFade*=1.-smoothstep(.35,1.1,aa);
 float dots=1.-smoothstep(.10,.10+aa*.6,length(fract(uv)-.5));
 float hatch=stripe((surface.x+surface.y*.62)*28.,.10);
 float road=step(abs(P.x),6.5)*step(P.y,.06)*step(-.1,P.y);
 color*=1.-inkFade*shade*(dots*.16+hatch*.08)*(1.-road*.85);
 float facing=abs(dot(n,normalize(uEye-P))),edge=1.-smoothstep(.055,.17,facing);
 color=mix(color,vec3(.035,.035,.095),edge*.60);
 color+=metal*pow(max(dot(reflect(-normalize(vec3(-.7,.55,.4)),n),normalize(uEye-P)),0.),24.)*.15;
 float paper=step(.7,base.r)*step(.65,base.g)*step(base.b,.84);
 color+=paper*vec3(.04,.025,.0);
 if(uGround>.5&&P.x< -10.5&&P.y<-.2){
  float wave=sin(P.z*2.+P.x*.22+uClock*.35)*.5+.5;
  vec3 sea=mix(vec3(.33,.27,.51),vec3(.035,.12,.32),uTwilight);
  float path=exp(-pow((P.x+22.)/13.,2.));float glint=smoothstep(.82,.96,wave)*path;
  color=sea+mix(vec3(.65,.28,.20),vec3(.12,.21,.42),uTwilight)*glint;
 }
 // Emission does not switch with progress; its contrast grows naturally.
 float emitter=step(.97,base.r)*step(.62,base.g)*step(base.b,.75);
 color=mix(color,base*vec3(1.,.87,.76),emitter);
 if(uGlass>.5){float rim=pow(1.-facing,3.);color+=vec3(.12,.34,.46)*rim;}
 float fog=1.-exp(-distance*.0055);vec3 fogColor=mix(vec3(.77,.43,.48),vec3(.13,.18,.37),uTwilight);
 color=mix(color,fogColor,fog);color=mix(color,base,uEmissive);
 float alpha=1.;if(uGlass>1.5){color=mix(vec3(.19,.37,.55),vec3(.85,.50,.55),pow(1.-facing,4.));alpha=.055+.14*pow(1.-facing,4.);}
 gl_FragColor=vec4(clamp(color,0.,1.),alpha*uAlpha);
}`;
export async function createSky(gl,shader){
 const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=1024;const ctx=atlas.getContext('2d');
 // User-edited cloud artwork; retain the current panoramic placement.
 const artwork=new Image();artwork.src=new URL('./assets/runtime/clouds.webp',import.meta.url).href;
 await artwork.decode();ctx.drawImage(artwork,0,0,atlas.width,atlas.height);
 // Feather the silhouette only; retain the cloud's internal colour and shading.
 const feather=document.createElement('canvas');feather.width=atlas.width;feather.height=atlas.height;
 const featherCtx=feather.getContext('2d');featherCtx.filter='blur(5px)';featherCtx.drawImage(atlas,0,0);
 const original=ctx.getImageData(0,0,atlas.width,atlas.height),soft=featherCtx.getImageData(0,0,atlas.width,atlas.height);
 for(let i=0;i<soft.data.length;i+=4){
  const keep=Math.min(1,original.data[i+3]/220);
  for(let channel=0;channel<3;channel++)soft.data[i+channel]=soft.data[i+channel]*(1-keep)+original.data[i+channel]*keep;
 }
 ctx.putImageData(soft,0,0);
 const cloud=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,cloud);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){uv=p;gl_Position=vec4(p,.9999,1.);}'));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 uv;uniform sampler2D clouds;uniform vec3 forward,right,up;uniform float aspect,tanFov,twilight,cloudTime;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){vec3 d=normalize(forward+right*uv.x*aspect*tanFov+up*uv.y*tanFov);float h=clamp(d.y*.9+.1,0.,1.);
 vec3 horizon=mix(vec3(1.,.56,.37),vec3(.60,.25,.46),twilight),top=mix(vec3(.30,.22,.56),vec3(.035,.055,.20),twilight);
 vec3 c=mix(horizon,top,smoothstep(0.,.75,h));float glow=exp(-pow((d.y-.025)*14.,2.));c+=mix(vec3(.10,.035,.01),vec3(.08,.025,.035),twilight)*glow;
 vec2 skyUV=vec2(atan(d.x,-d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5);
 vec4 cloudBase=texture2D(clouds,skyUV);
 // Two travelling waves deform colour inside the cloud, with a fixed silhouette.
 float core=smoothstep(.12,.72,cloudBase.a);
 vec2 wave=vec2(sin(skyUV.y*113.+skyUV.x*31.+cloudTime*.48)+.45*sin(skyUV.y*207.-cloudTime*.31),cos(skyUV.x*97.-skyUV.y*23.+cloudTime*.37));
 vec4 cloudSample=texture2D(clouds,skyUV+wave*vec2(.0022,.0028)*core);
 float cloudMask=cloudBase.a*(1.-smoothstep(.22,.93,twilight));c=mix(c,cloudSample.rgb,cloudMask*.88);
 vec2 grid=skyUV*vec2(900.,450.),cell=floor(grid),offset=vec2(hash(cell+19.),hash(cell+73.))*.7+.15;
 float star=(1.-smoothstep(.045,.16,length(fract(grid)-offset)))*step(.992,hash(cell))*smoothstep(.52,.98,twilight)*smoothstep(.035,.20,d.y);
 c+=star*mix(vec3(.50,.65,1.),vec3(1.,.88,.72),hash(cell+5.))*.85;
 gl_FragColor=vec4(c,1.);}`));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const attr=gl.getAttribLocation(program,'p'),loc=Object.fromEntries(['forward','right','up','aspect','tanFov','twilight','cloudTime'].map(x=>[x,gl.getUniformLocation(program,x)])),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
 return{render({forward,side,up,fov,twilight,aspect,cloudTime=0}){gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,cloud);gl.uniform1i(gl.getUniformLocation(program,'clouds'),0);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);gl.uniform3fv(loc.forward,forward);gl.uniform3fv(loc.right,side);gl.uniform3fv(loc.up,up);gl.uniform1f(loc.aspect,aspect);gl.uniform1f(loc.tanFov,Math.tan(fov*Math.PI/360));gl.uniform1f(loc.twilight,twilight);gl.uniform1f(loc.cloudTime,cloudTime);gl.drawArrays(gl.TRIANGLES,0,6);gl.disableVertexAttribArray(attr);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);}};
}
