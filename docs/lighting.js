// One static sun-shadow pass. The receiver samples actual scene geometry;
// indoor fixture fields are separate from the visible apertures.
export const sunDirection=[-.68,.53,.32];
export function createSunShadow(gl,scene,{shader,lookAt,multiply,direction=sunDirection}){
 const supported=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=2048,size=supported&&!matchMedia('(pointer: coarse)').matches?2048:1024;
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const frame=gl.createFramebuffer(),depth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Sun-shadow target incomplete');
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec3 position;uniform mat4 lightVP;void main(){gl_Position=lightVP*vec4(position,1.);}'));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision highp float;void main(){float d=min(gl_FragCoord.z,.99999);vec4 p=fract(d*vec4(1.,255.,65025.,16581375.));p-=p.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=p;}'));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const target=[5,0,6],eye=target.map((v,i)=>v+direction[i]*110),view=lookAt(eye,target),w=38,h=43,near=1,far=180;
 const projection=new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(far-near),0,0,0,-(far+near)/(far-near),1]),matrix=multiply(projection,view);
 const attr=gl.getAttribLocation(program,'position');gl.useProgram(program);gl.uniformMatrix4fv(gl.getUniformLocation(program,'lightVP'),false,matrix);gl.bindBuffer(gl.ARRAY_BUFFER,scene.b);gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,3,gl.FLOAT,false,36,0);gl.viewport(0,0,size,size);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.DITHER);gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,scene.count);gl.disableVertexAttribArray(attr);gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.BLEND);gl.enable(gl.DITHER);gl.deleteProgram(program);gl.deleteFramebuffer(frame);gl.deleteRenderbuffer(depth);
 return{texture,matrix,size,direction};
}

const environmentFragmentSource=`precision highp float;
varying vec3 vColor;varying vec3 vNormal;varying vec3 vPosition;
uniform vec3 uEye;uniform float uEmissive,uFlow,uClock,uGround,uGlass;
uniform mat4 uLightVP;uniform sampler2D uShadow;uniform float uShadowPixel;
uniform vec3 uSunDirection;uniform float uSunGain,uPracticalGain;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
vec3 shopLocal(vec3 p){vec2 q=p.xz-vec2(15.,-18.);return vec3(18.8+.819152*q.x+.573576*q.y,p.y,-23.1-.573576*q.x+.819152*q.y);}
float visibility(vec3 n){vec4 q=uLightVP*vec4(vPosition,1.);vec3 p=q.xyz/q.w*.5+.5;if(p.x<.002||p.x>.998||p.y<.002||p.y>.998||p.z>1.)return 1.;float bias=max(.00035,.0014*(1.-max(dot(n,normalize(uSunDirection)),0.)));/*RECEIVER_GRADIENT*/float total=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec4 depthSample=texture2D(uShadow,p.xy+vec2(float(x),float(y))*uShadowPixel);float depth=dot(depthSample,vec4(1.,1./255.,1./65025.,1./16581375.));total+=step(p.z/*RECEIVER_OFFSET*/-bias,depth);}return total/9.;}
vec3 practical(vec3 local,vec3 normal,vec3 lamp){vec3 L=lamp-local;float d2=dot(L,L),diff=max(dot(normal,normalize(L)),0.);float aperture=smoothstep(-.12,.22,normalize(L).y);return vec3(1.,.85,.62)*diff*aperture*2.0/(1.+d2*.52);}
void main(){
 vec3 n=normalize(vNormal),base=vColor,local=shopLocal(vPosition),ln=vec3(.819152*n.x+.573576*n.z,n.y,-.573576*n.x+.819152*n.z);
 float inside=step(13.45,local.x)*step(local.x,24.18)*step(-28.8,local.z)*step(local.z,-23.15)*step(vPosition.y,4.4);
 float road=step(abs(vPosition.x),6.5)*step(vPosition.y,.035)*step(-.08,vPosition.y)*step(.8,n.y)*uGround;
 if(road>.5){vec2 p=vec2(vPosition.x,(vPosition.z-uFlow));float grit=mix(.5,noise(p*31.),1.-smoothstep(6.,30.,length(vPosition-uEye)));base*=.95+.10*grit;float crack=1.-smoothstep(.015,.035,abs(sin(p.y*.18+p.x*.17+noise(p*.21)*.7)));base*=1.-crack*.18;}
 if(uGround>.5&&vPosition.x< -10.5&&vPosition.y<-.2){vec2 p=vPosition.xz;float wave=sin(p.y*3.2+p.x*.8+uClock*.65)+sin(p.y*1.7-p.x*.63-uClock*.3);base=mix(vec3(.16,.37,.40),vec3(.40,.59,.56),.5+.15*wave);float streak=pow(max(0.,sin(p.y*9.+p.x*.4+uClock*.8)),22.);float glint=exp(-pow((p.x+22.)/14.,2.));base+=vec3(.4,.23,.08)*streak*glint*.4;}
 if(inside>.5&&uGround>.5){
  float floorWood=step(.33,local.y)*step(local.y,.39)*step(.8,n.y);
  float deskWood=step(23.01,local.x)*step(local.x,24.)*step(-27.24,local.z)*step(local.z,-25.24)*step(1.285,local.y)*step(local.y,1.3)*step(.8,n.y);
  if(floorWood+deskWood>.5){float along=mix(local.x,local.z,deskWood),across=mix(local.z,local.x,deskWood);float grain=sin(across*170.+noise(vec2(along*.7,across*11.))*9.);float detail=1.-smoothstep(2.,10.,length(vPosition-uEye));base*=.96+detail*(.025*grain+.025*noise(vec2(along*1.2,across*64.)));}
  else if(abs(ln.x)>.9&&local.y>.6){base*=.97+.045*noise(local.zy*47.);}
 }
 float sun=max(dot(n,normalize(uSunDirection)),0.),shadow=uGround>.5?visibility(n):1.;
 vec3 ambient=mix(vec3(.38,.48,.53),vec3(.46,.46,.39),inside);vec3 light=ambient+vec3(1.05,.72,.40)*sun*shadow*uSunGain;
 light+=(.5+.5*n.y)*mix(vec3(.13,.17,.19),vec3(.06,.065,.05),inside);
 if(inside>.5)light+=uPracticalGain*(practical(local,ln,vec3(15.,3.05,-25.5))+practical(local,ln,vec3(18.8,3.05,-25.5))+practical(local,ln,vec3(22.6,3.05,-25.5)));
 vec3 color=base*light;
 float emitter=inside*step(3.045,local.y)*step(local.y,3.115)*step(.94,base.r)*step(.75,base.g);
 color=mix(color,mix(vec3(.18,.16,.11),vec3(1.6,1.35,.82),uPracticalGain),emitter);
 if(uGlass>.5&&base.b>base.r*1.3&&base.b>base.g*1.05){float rim=pow(1.-abs(dot(n,normalize(uEye-vPosition))),3.);color+=vec3(.23,.47,.53)*rim;}
 float fog=1.-exp(-length(vPosition-uEye)*.0045);color=mix(color,vec3(.75,.65,.52),fog);color=mix(color,base,uEmissive);
 color=max(color,vec3(0.));color=(color*(2.51*color+.03))/(color*(2.43*color+.59)+.14);
 float alpha=(uGlass>.5&&base.b>.38&&base.b>base.g*1.05&&base.r<.5)?.86:1.;
 if(uGlass>1.5){float rim=pow(1.-abs(dot(n,normalize(uEye-vPosition))),4.);color=mix(vec3(.50,.65,.66),vec3(.84,.80,.67),rim);alpha=.055+.20*rim;}
 gl_FragColor=vec4(clamp(color,0.,1.),alpha);
}`;


export function environmentFragment(derivatives){
 const gradient=derivatives?'vec2 dx=dFdx(p.xy),dy=dFdy(p.xy);float determinant=dx.x*dy.y-dx.y*dy.x;vec2 gradient=abs(determinant)>1.e-12?vec2(dy.y*dFdx(p.z)-dx.y*dFdy(p.z),dx.x*dFdy(p.z)-dy.x*dFdx(p.z))/determinant:vec2(0.);gradient=clamp(gradient,vec2(-2.),vec2(2.));':'';
 return (derivatives?'#extension GL_OES_standard_derivatives : enable\n':'')+environmentFragmentSource.replace('/*RECEIVER_GRADIENT*/',gradient).replace('/*RECEIVER_OFFSET*/',derivatives?'+dot(gradient,vec2(float(x),float(y))*uShadowPixel)':'').replace('max(.00035,.0014*',derivatives?'max(.0012,.002*':'max(.0015,.003*');
}
