import {experienceMedia} from './experience-media.js';
import {applyProjectLayout,clearProjectLayout} from './layout-store.js';
import {renderCaseStudy} from './project-detail.js';
import {projects,groups,text} from './projects.js';
import {shopPoint} from './scene.js';
import {interiorPose} from './interior-route.js';

export function createWorkWall(gl,{identity,multiply,project,deckMesh,deckOutline}){
 const root=document.createElement('section');root.id='workWall';root.setAttribute('aria-label','Portfolio skateboard wall');root.hidden=true;
 root.innerHTML='<div id="wallTabs" role="group" aria-label="Project categories"></div><div id="wallHeadings"></div><div id="wallTargets"></div><aside id="wallPreview" hidden><strong></strong><p></p><button type="button" id="viewWork">View project</button></aside>';
 document.body.append(root);
 const dialog=document.createElement('dialog');dialog.id='workDialog';dialog.setAttribute('aria-labelledby','workTitle');
 dialog.innerHTML='<div class="work-dialog-bar"><img src="assets/tag.png" alt="SHXIAO"><button id="closeWork" type="button" autofocus>Close ×</button></div><article id="workContent" tabindex="0"></article>';
 document.body.append(dialog);
 if(['127.0.0.1','localhost'].includes(location.hostname)){const edit=document.createElement('a');edit.href='editor.html';edit.target='_blank';edit.rel='noopener';edit.textContent='排版编辑 ↗';edit.className='layout-editor-link';dialog.querySelector('.work-dialog-bar').insertBefore(edit,dialog.querySelector('#closeWork'));}
 const preview=root.querySelector('#wallPreview'),targets=root.querySelector('#wallTargets'),tabs=root.querySelector('#wallTabs');
 const mediaQuery=matchMedia('(max-width: 700px)'),coarse=()=>matchMedia('(hover: none)').matches||mediaQuery.matches;
 let lang='en',active=-1,selectedGroup=0,visible=false,leaveTimer,previousFocus,previousOverflow='',frozen=false;
 mediaQuery.addEventListener('change',()=>{active=-1;preview.hidden=true;root.dataset.selected='';});
 const t=(en,zh)=>lang==='zh'?zh:en;
 const closeButton=dialog.querySelector('#closeWork'),content=dialog.querySelector('#workContent');
 function select(index){if(frozen)return;clearTimeout(leaveTimer);active=index;root.dataset.selected=String(index);updatePreviewText();}
 function clearSelection(){if(frozen||coarse())return;clearTimeout(leaveTimer);leaveTimer=setTimeout(()=>{active=-1;preview.hidden=true;root.dataset.selected='';},140);}
 const buttons=projects.map((p,index)=>{const b=document.createElement('button');b.type='button';b.className='deck-hit';b.dataset.project=p.id;b.setAttribute('aria-haspopup','dialog');b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')select(index);});b.addEventListener('pointerleave',clearSelection);b.addEventListener('focus',()=>select(index));b.addEventListener('blur',()=>{if(!frozen&&!coarse())clearSelection();});b.addEventListener('click',()=>{select(index);openProject(index);});targets.append(b);return b;});
 const headings=groups.map((g,i)=>{const h=document.createElement('h2');h.className='wall-heading';h.dataset.group=g.id;const image=document.createElement('img');image.loading='lazy';image.src='assets/tags/'+({interactive:'interactive','3d':'3d','2d':'2d',film:'sound'}[g.id])+'.png';image.alt='';h.append(image);root.querySelector('#wallHeadings').append(h);const tab=document.createElement('button');tab.type='button';tab.dataset.group=g.id;tab.addEventListener('click',()=>{selectedGroup=i;active=-1;preview.hidden=true;root.dataset.selected='';});tabs.append(tab);return{h,tab};});
 preview.addEventListener('pointerenter',()=>clearTimeout(leaveTimer));preview.addEventListener('pointerleave',clearSelection);
 document.addEventListener('pointerdown',e=>{if(coarse()&&visible&&!frozen&&!e.target.closest('.deck-hit,#wallPreview,#wallTabs')){active=-1;preview.hidden=true;root.dataset.selected='';}});
 root.querySelector('#viewWork').onclick=()=>{if(active>=0)openProject(active);};
 function updatePreviewText(){if(active<0)return;const p=projects[active];preview.querySelector('strong').textContent=text(p.title,lang)+' | '+text(p.type,lang);preview.querySelector('p').textContent=text(p.summary,lang);root.querySelector('#viewWork').textContent=t('View project','查看作品');}
 function updateLanguage(value){if(lang===value&&root.dataset.localized)return;lang=value;root.dataset.localized='true';groups.forEach((g,i)=>{headings[i].h.setAttribute('aria-label',text(g.title,lang));headings[i].tab.textContent=text(g.title,lang);});buttons.forEach((b,i)=>b.setAttribute('aria-label',text(projects[i].title,lang)+' | '+text(projects[i].type,lang)));closeButton.textContent=t('Close ×','关闭 ×');updatePreviewText();}
 function append(tag,value,className){const el=document.createElement(tag);el.textContent=value;if(className)el.className=className;content.append(el);return el;}
 function openProject(index){
  if(frozen)return;
  clearProjectLayout(content);content.className='';
  select(index);clearTimeout(leaveTimer);const p=projects[index];previousFocus=buttons[index];content.replaceChildren();
  append('p',text(p.type,lang),'work-type');const h=append('h1',text(p.title,lang));h.id='workTitle';append('p',text(p.summary,lang),'work-intro');
  if(p.pages?.length||p.youtube||p.reports?.length)renderCaseStudy(content,p,lang);
  else{
  if(p.pending)append('p',t('Development placeholder — project identity and content need confirmation.','开发占位：项目名称与内容待确认。'),'material-note');
  if(p.media.length){const gallery=document.createElement('div');gallery.className='work-gallery';for(const [i,file] of p.media.entries()){const figure=document.createElement('figure'),img=document.createElement('img');img.src='assets/work/'+file;img.alt=text(p.title,lang)+' — '+t('image ','图片 ')+(i+1);img.loading=i?'lazy':'eager';figure.append(img);const caption=document.createElement('figcaption');caption.textContent=file==='whispers.png'?t('Existing project cover','现有项目封面'):t('Existing rendered frame','现有渲染画面')+' '+(i+1);figure.append(caption);gallery.append(figure);}content.append(gallery);}
  else append('div',t('Artwork and video have not been supplied for this project.','此项目的图片与视频尚未提供。'),'material-note');
  if(p.posterSet){append('h2',t('One project, one collection','一个项目，一组作品'));append('p',t('Experimental type and all three posters belong in this window. The source files are still needed.','实验字体与三张海报统一在本窗口展示，原始文件待补充。'));const pending=document.createElement('div');pending.className='poster-pending';for(const label of[t('Type experiments','字体实验'),t('Poster 1','海报 1'),t('Poster 2','海报 2'),t('Poster 3','海报 3')]){const item=document.createElement('div');item.textContent=label+' — '+t('file pending','文件待补');pending.append(item);}content.append(pending);}
  append('p',t('Available material only. Additional video, project documentation and final cover can be added here.','当前仅展示已核实材料。作品视频、项目说明与最终封面可在此补充。'),'work-footnote');
  }
  if(p.youtube){content.dataset.layoutProject=p.id;applyProjectLayout(content,p.id,lang);}
  frozen=true;previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';document.dispatchEvent(new CustomEvent('v5-work-open'));dialog.showModal();content.scrollTop=0;closeButton.focus();
 }
 function openExperience(e,trigger){
  if(frozen)return;clearTimeout(leaveTimer);previousFocus=trigger;clearProjectLayout(content);content.replaceChildren();content.className='experience-detail';
  append('p',text(e.kind,lang),'work-type');const h=append('h1',text(e.org,lang));h.id='workTitle';
  append('p',text(e.role,lang)+' / '+text(e.date,lang),'experience-meta');
  append('h2',t('Responsibilities & contributions','职责与参与内容'));
  const ul=document.createElement('ul');for(const fact of e.facts){const li=document.createElement('li');li.textContent=text(fact,lang);ul.append(li);}content.append(ul);
  const assets=experienceMedia[e.id];
  if(assets?.images?.length){const gallery=append('div','','work-gallery experience-gallery');
   for(const [i,item] of assets.images.entries()){const figure=document.createElement('figure'),a=document.createElement('a'),img=document.createElement('img');a.href='assets/experience/'+item.file;a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',item.alt+' — '+t('Open full-size image','打开大图'));img.src=a.href;img.alt=item.alt;img.width=item.width;img.height=item.height;img.loading=i?'lazy':'eager';a.append(img);figure.append(a);gallery.append(figure);}
  }
  if(assets?.documents?.length){const links=append('div','','case-report-links');for(const doc of assets.documents){const a=document.createElement('a');a.href='assets/experience/'+doc.file;a.download=doc.file;a.textContent=doc.title+' — '+t('Download PDF','下载 PDF');links.append(a);}}

  frozen=true;previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';document.dispatchEvent(new CustomEvent('v5-work-open'));dialog.showModal();content.scrollTop=0;closeButton.focus();
 }
 document.addEventListener('v5-layout-change',()=>{if(content.dataset.layoutProject)applyProjectLayout(content,content.dataset.layoutProject,lang);});
 closeButton.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{dialog.querySelectorAll('video,audio').forEach(el=>el.pause());dialog.querySelectorAll('iframe').forEach(el=>el.remove());frozen=false;document.body.style.overflow=previousOverflow;previousFocus?.focus({preventScroll:true});});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});

 function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const program=gl.createProgram();
 gl.attachShader(program,compile(gl.VERTEX_SHADER,'attribute vec3 position;attribute vec3 normal;attribute vec2 texcoord;attribute float face;uniform mat4 vp;uniform mat4 model;varying vec2 uv;varying vec3 n;varying float f;void main(){uv=texcoord;n=mat3(model)*normal;f=face;gl_Position=vp*model*vec4(position,1.);}'));
 gl.attachShader(program,compile(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D art;uniform float dim;varying vec2 uv;varying vec3 n;varying float f;void main(){vec3 color=f>.9?texture2D(art,uv).rgb:mix(vec3(.25,.16,.09),vec3(.75,.54,.30),f);float light=.84+.16*max(dot(normalize(n),normalize(vec3(-.3,.6,1.))),0.);gl_FragColor=vec4(color*light*dim,1.);}'));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const at=['position','normal','texcoord','face'].map(n=>gl.getAttribLocation(program,n));const un=Object.fromEntries(['vp','model','art','dim'].map(n=>[n,gl.getUniformLocation(program,n)]));
 const verts=deckMesh,outline=deckOutline;
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
 function makeArt(p,index){const c=document.createElement('canvas');c.width=1536;c.height=404;const ctx=c.getContext('2d'),texture=gl.createTexture();
  function paint(image){ctx.fillStyle=['#453c39','#6e6456','#58676a','#685a50'][Math.floor(index/4)%4];ctx.fillRect(0,0,c.width,c.height);if(image){const scale=Math.max(c.width/image.width,c.height/image.height),sw=c.width/scale,sh=c.height/scale;ctx.drawImage(image,(image.width-sw)/2,(image.height-sh)/2,sw,sh,0,0,c.width,c.height);ctx.fillStyle='#141a20b8';ctx.fillRect(190,250,1160,125);}else{ctx.strokeStyle='#c0a57e55';for(let y=18;y<404;y+=22){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(1536,y+4);ctx.stroke();}ctx.fillStyle='#d9c7a7';ctx.font='22px Arial';ctx.fillText(p.pending?'PROJECT TO CONFIRM / \u9879\u76ee\u5f85\u786e\u8ba4':'COVER PENDING / \u5c01\u9762\u5f85\u8865',230,120);}
   ctx.fillStyle='#fff2d8';ctx.font='bold 54px Arial';const title=p.pending?(index===3?'3D / 04':'INTERACTIVE / 03'):p.title[0];const max=1080,measure=ctx.measureText(title).width;if(measure>max)ctx.font='bold '+Math.floor(54*max/measure)+'px Arial';ctx.fillText(title,230,image?305:205);ctx.font='25px Arial';ctx.fillStyle='#e8d2a9';ctx.fillText(p.type[0],230,image?347:253);
   // Eight truck mounting holes keep the graphic recognisably a bare deck.
   for(const center of[170,1366])for(const dx of[-19,19])for(const y of[157,247]){ctx.beginPath();ctx.arc(center+dx,y,5,0,Math.PI*2);ctx.fillStyle='#141b1d';ctx.fill();ctx.strokeStyle='#cfbc91';ctx.lineWidth=1.5;ctx.stroke();}
   gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  }paint();if(p.cover){const img=new Image();img.onload=()=>{paint(img);document.dispatchEvent(new Event('v5-assets-ready'));};img.src='assets/runtime/covers/'+p.id+'.webp';}return texture;
 }
 const textures=projects.map(()=>null);let artStarted=false;function preload(){if(artStarted)return;artStarted=true;projects.forEach((p,i)=>textures[i]=makeArt(p,i));}
 const amounts=projects.map(()=>0);
 const poses=projects.map((_,i)=>{const group=groups.find(g=>g.indices.includes(i)),order=group.indices.indexOf(i);return{x:group.x,y:group.ys[order],z:-28.25+order*.16,group:groups.indexOf(group)};});
 const angle=35*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
 function modelFor(i,hover=amounts[i]){const mobile=mediaQuery.matches,p=poses[i],towardCenter=mobile?0:Math.sign(18.8-p.x)*.9*hover,mobileLift=mobile?-.18+(p.y<1.7?.45*hover:0):(p.y<1.1?.2*hover:0),pos=shopPoint([p.x+towardCenter,p.y+mobileLift,p.z+hover*(mobile?.25:.82)]),scale=(mobile?.8:1)*(1+hover*.025);return new Float32Array([c*scale,0,s*scale,0,0,scale,0,0,-s*scale,0,c*scale,0,...pos,1]);}
 function point(m,x,y,z){return[0,1,2].map(i=>m[i]*x+m[4+i]*y+m[8+i]*z+m[12+i]);}
 function bounds(m){const pts=outline.map(([x,y,z])=>project(point(m,x,y,z))),left=Math.min(...pts.map(p=>p.x)),right=Math.max(...pts.map(p=>p.x)),top=Math.min(...pts.map(p=>p.y)),bottom=Math.max(...pts.map(p=>p.y));return{pts,left,right,top,bottom,valid:pts.every(p=>p.w>.12)&&left<innerWidth&&right>0&&top<innerHeight&&bottom>0};}
 function render({vp,dt,p,motion,lang:language,observing=false}){
  updateLanguage(language);if(observing){active=-1;preview.hidden=true;}visible=interiorPose(p).wallInteractive;root.hidden=!visible;root.setAttribute('aria-hidden',String(!visible));document.body.classList.toggle('browsing-work',visible);
  const mobile=mediaQuery.matches;
  if(p<.55)return;preload();
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);at.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,[3,3,2,1][i],gl.FLOAT,false,36,[0,12,24,32][i]);});gl.uniformMatrix4fv(un.vp,false,vp);gl.uniform1i(un.art,0);gl.activeTexture(gl.TEXTURE0);
  for(let i=0;i<projects.length;i++){
   const show=!mobile||poses[i].group===selectedGroup;
   amounts[i]+=((active===i&&visible?1:0)-amounts[i])*(motion?1-Math.exp(-dt*13):1);
   buttons[i].hidden=!visible||!show;
   if(!show)continue;
   const m=modelFor(i);gl.uniformMatrix4fv(un.model,false,m);gl.uniform1f(un.dim,active>=0&&active!==i?.83:1);gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.drawArrays(gl.TRIANGLES,0,verts.length/9);
   if(visible){const b=bounds(m),base=bounds(modelFor(i,0));buttons[i].hidden=!b.valid;if(!b.valid)continue;const useBase=!observing&&base.valid,left=useBase?Math.min(b.left,base.left):b.left,right=useBase?Math.max(b.right,base.right):b.right,top=useBase?Math.min(b.top,base.top):b.top,bottom=useBase?Math.max(b.bottom,base.bottom):b.bottom;
    Object.assign(buttons[i].style,{left:left+'px',top:top+'px',width:right-left+'px',height:bottom-top+'px',clipPath:observing?'polygon('+b.pts.map(q=>((q.x-left)/(right-left)*100)+'% '+((q.y-top)/(bottom-top)*100)+'%').join(',')+')':'none',zIndex:active===i?'30':String(10+poses[i].group*4+groups[poses[i].group].indices.indexOf(i))});buttons[i].setAttribute('aria-expanded',String(active===i));
    if(active===i){preview.hidden=true;const width=Math.min(350,innerWidth-32);preview.style.width=width+'px';preview.style.left=Math.max(16,Math.min(innerWidth-width-16,(b.left+b.right-width)/2))+'px';preview.style.top=(mobile?Math.max(b.bottom+10,innerHeight-285):Math.max(b.bottom+10,innerHeight-165))+'px';}
   }
  }
  at.forEach(a=>gl.disableVertexAttribArray(a));
  groups.forEach((g,i)=>{const h=headings[i].h;const pos=project(shopPoint([g.x,g.heading,-28.1]));h.hidden=!visible||mobile||pos.w<=.12||pos.y<0||pos.y>innerHeight||pos.x<0||pos.x>innerWidth;const halfWidth=h.offsetWidth/2,halfHeight=h.offsetHeight/2;const x=Math.max(halfWidth+16,Math.min(innerWidth-halfWidth-16,pos.x));let y=pos.y;const languageRect=document.querySelector('#language').getBoundingClientRect();if(x+halfWidth>languageRect.left-12&&y-halfHeight<languageRect.bottom+10)y=languageRect.bottom+halfHeight+10;h.style.left=x+'px';h.style.top=y+'px';headings[i].tab.setAttribute('aria-pressed',String(i===selectedGroup));});
  if(active<0||!visible)preview.hidden=true;
 }
 return{preload,render,openExperience,get isOpen(){return frozen;},get cameraOffset(){return mediaQuery.matches&&visible?groups[selectedGroup].x-18.8:0;},get cameraForward(){return mediaQuery.matches&&visible?.4:0;},get selected(){return active;}};
}
