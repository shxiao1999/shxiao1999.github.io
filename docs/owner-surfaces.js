// Artwork lives in the depth-tested scene; DOM elements provide only hit areas.
export const bottleLabelCorners=[[-.2625,.415,.183],[.2625,.415,.183],[.2625,-.355,.183],[-.2625,-.355,.183]];
export async function createOwnerSurfaces(gl,{shader}){
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec3 position;attribute vec2 uv;uniform mat4 vp,model;varying vec2 t;void main(){t=uv;gl_Position=vp*model*vec4(position,1.);}'));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D art;varying vec2 t;void main(){gl_FragColor=texture2D(art,t);}'));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const pos=gl.getAttribLocation(program,'position'),uv=gl.getAttribLocation(program,'uv'),vpLoc=gl.getUniformLocation(program,'vp'),modelLoc=gl.getUniformLocation(program,'model');
 const buffer=gl.createBuffer(),identity=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 const textures=await Promise.all(['assets/contact/owner-poster.webp','assets/about/owner-label.webp','assets/tags/keep-rolling.webp'].map(async src=>{
  const img=new Image();img.src=src;await img.decode();const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  for(const axis of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return texture;
 }));
 return{draw(vp,corners,index,model=identity){
  const texcoords=[[0,0],[1,0],[1,1],[0,1]],vertices=[];for(const i of[0,1,2,0,2,3])vertices.push(...corners[i],...texcoords[i]);
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12);
  gl.uniformMatrix4fv(vpLoc,false,vp);gl.uniformMatrix4fv(modelLoc,false,model);gl.uniform1i(gl.getUniformLocation(program,'art'),0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,textures[index]);
  gl.drawArrays(gl.TRIANGLES,0,6);gl.disableVertexAttribArray(pos);gl.disableVertexAttribArray(uv);
 }};
}
