// Original environmental print atlas. These are decorative shop graphics,
// never replacement artwork for the owner's unprovided portfolio covers.
export function createShopGraphics(gl,{shopPoint,shader}){
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;const ctx=canvas.getContext('2d');
 const papers=['#dccb9f','#9bb8a9','#c18b69','#d2b15f'],ink='#243e39';
 const copy=[['SKATE','& RECORDS','IMAGE / SOUND / INTERACTION'],['33⅓','45 RPM','SIDE A / SIDE B'],['STEREO','SOUND','SKATE / RECORDS'],['SIDE A','SIDE B','PLAY / FLIP / REPEAT']];
 for(let i=0;i<4;i++){
  ctx.save();ctx.translate(i*512,0);ctx.fillStyle=papers[i];ctx.fillRect(0,0,512,1024);ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(22,22,468,980);ctx.fillStyle=ink;ctx.font='bold 18px monospace';ctx.fillText('SHXIAO / SKATE & RECORDS',42,68);
  ctx.save();ctx.beginPath();ctx.rect(36,110,440,420);ctx.clip();
  if(i%2===0){for(let j=0;j<8;j++){ctx.beginPath();ctx.lineWidth=7;ctx.arc(256,300,36+j*29,0,Math.PI*2);ctx.stroke();}ctx.fillRect(245,110,22,410);}
  else{for(let j=0;j<11;j++){ctx.beginPath();ctx.moveTo(35,115+j*37);ctx.lineTo(475,315+j*37);ctx.stroke();}ctx.fillRect(72,170,95,300);ctx.fillRect(205,200,95,300);ctx.fillRect(338,140,95,300);}
  ctx.restore();ctx.font='900 96px Impact,Arial Black,sans-serif';ctx.fillText(copy[i][0],38,672,435);ctx.font='900 65px Impact,Arial Black,sans-serif';ctx.fillText(copy[i][1],39,752,434);ctx.fillRect(40,811,432,6);ctx.font='bold 17px monospace';ctx.fillText(copy[i][2],42,858,430);ctx.font='bold 18px monospace';ctx.fillText('IMAGE   SOUND   INTERACTION',42,953,430);ctx.restore();
 }
 const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const vertices=[];
 function panel(corners,i){const uv=[[i/4,0],[(i+1)/4,0],[(i+1)/4,1],[i/4,1]];for(const j of[0,1,2,0,2,3])vertices.push(...shopPoint(corners[j]),...uv[j]);}
 // Left-wall generic paper prints are replaced by personal photo decks.
 for(const [i,x] of[14.2,15.0,16.1,20.8,21.5,22.5,23.3].entries()){
  const h=.25+(i%3)*.025,y=.58,z=-22.905,w=.20;
  panel([[x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z]],i%4);
 }
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec3 position;attribute vec2 uv;uniform mat4 vp;varying vec2 texcoord;void main(){texcoord=uv;gl_Position=vp*vec4(position,1.);}'));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D atlas;varying vec2 texcoord;void main(){vec3 c=texture2D(atlas,texcoord).rgb;gl_FragColor=vec4(c*vec3(.84,.83,.74),1.);}'));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const position=gl.getAttribLocation(program,'position'),uv=gl.getAttribLocation(program,'uv'),vpLoc=gl.getUniformLocation(program,'vp');
 return{render(vp){gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12);gl.uniformMatrix4fv(vpLoc,false,vp);gl.uniform1i(gl.getUniformLocation(program,'atlas'),0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.drawArrays(gl.TRIANGLES,0,vertices.length/5);gl.disableVertexAttribArray(position);gl.disableVertexAttribArray(uv);}};
}
