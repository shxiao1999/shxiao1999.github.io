import {shopPoint} from './scene.js';
import {experiences,contact} from './experience-data.js';
import {desk,poster,interiorPose} from './interior-route.js';

// A projective DOM face shares the exact four world corners of its WebGL paper.
// Text stays vector-sharp and the browser hit region follows the actual paper plane.
function projectPlane(el,corners,project,width,height){
 const points=corners.map(project),src=[[0,0],[width,0],[width,height],[0,height]],rows=[];
 if(points.some(p=>p.w<=.05)){el.hidden=true;return;}
 for(let i=0;i<4;i++){const[x,y]=src[i],{x:X,y:Y}=points[i];rows.push([x,y,1,0,0,0,-X*x,-X*y,X],[0,0,0,x,y,1,-Y*x,-Y*y,Y]);}
 for(let c=0;c<8;c++){let pivot=c;for(let r=c+1;r<8;r++)if(Math.abs(rows[r][c])>Math.abs(rows[pivot][c]))pivot=r;[rows[c],rows[pivot]]=[rows[pivot],rows[c]];const n=rows[c][c];if(Math.abs(n)<1e-10){el.hidden=true;return;}for(let k=c;k<9;k++)rows[c][k]/=n;for(let r=0;r<8;r++)if(r!==c){const f=rows[r][c];for(let k=c;k<9;k++)rows[r][k]-=f*rows[c][k];}}
 const[a,b,c,d,e,f,g,h]=rows.map(r=>r[8]);el.hidden=false;el.style.transform=`matrix3d(${a},${d},0,${g},${b},${e},0,${h},0,0,1,0,${c},${f},0,1)`;
}
function paperModel(corners){const o=corners[0],u=corners[1].map((v,i)=>v-o[i]),v=corners[3].map((v,i)=>v-o[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);return new Float32Array([...u,0,...v,0,...n.map(x=>-x/l),0,...o,1]);}
export function ticketCorners(i,lift=0){
 const angle=([-4,3,2,-3,-2,4][i])*(1-lift)*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle),u=[s,0,c],v=[-c,-.13*lift,s],center=[desk.x+.215-Math.floor(i/3)*.43,desk.top+.008+i*.0006+.065*lift,desk.z-.64+(i%3)*.64],w=.57,h=.35;
 return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>shopPoint(center.map((x,j)=>x+u[j]*a*w/2+v[j]*b*h/2)));
}
export function posterCorners(){return[[poster.x-.018,poster.y+poster.height/2,poster.z-poster.width/2],[poster.x-.018,poster.y+poster.height/2,poster.z+poster.width/2],[poster.x-.018,poster.y-poster.height/2,poster.z+poster.width/2],[poster.x-.018,poster.y-poster.height/2,poster.z-poster.width/2]].map(shopPoint);}
export function createInterior({project,openExperience,isOpen}){
 const root=document.createElement('section');root.id='interiorPaper';root.setAttribute('aria-label','Experience tickets and contact poster');document.body.append(root);
 let active=-1,language='',lastSection='',amounts=experiences.map(()=>0);
 const tickets=experiences.map((e,i)=>{const b=document.createElement('button');b.type='button';b.className='experience-ticket';b.id='ticket-'+e.id;b.setAttribute('aria-haspopup','dialog');b.style.setProperty('--paper',e.color);b.innerHTML='<small class="ticket-kind"></small><strong></strong><span class="ticket-role"></span><time></time><span class="ticket-bottom"><span class="ticket-number"></span><span class="ticket-action"></span></span><i class="ticket-barcode" aria-hidden="true"></i>';b.querySelector('.ticket-number').textContent=String(i+1).padStart(2,'0')+' / 06';
  b.addEventListener('pointerenter',()=>{if(!isOpen())active=i;});b.addEventListener('pointerleave',()=>{if(!isOpen())active=-1;});b.addEventListener('focus',()=>active=i);b.addEventListener('blur',()=>{if(!isOpen())active=-1;});b.onclick=()=>openExperience(e,b);root.append(b);return b;});
 const sheet=document.createElement('section');sheet.id='contactPoster';sheet.setAttribute('aria-label','Contact — Say Hi');
 sheet.innerHTML='<img class="contact-artwork" src="assets/contact/owner-poster.webp" alt="Say Hi — Yuqing Xiao. Email: shxiao1999@outlook.com. Call: 18880486610. Keep making crazy shit."><button id="contactCV" type="button" aria-label="View CV / 查看简历" aria-haspopup="dialog"></button><a class="poster-email" href="mailto:shxiao1999@outlook.com" aria-label="Email shxiao1999@outlook.com"></a><a class="poster-phone" href="tel:+8618880486610" aria-label="Call 18880486610"></a>';root.append(sheet);
 const cvDialog=document.createElement('dialog');cvDialog.id='cvDialog';cvDialog.setAttribute('aria-labelledby','cvTitle');
 cvDialog.innerHTML='<div class="cv-bar"><h2 id="cvTitle">CV</h2><button type="button" class="cv-close" aria-label="Close CV / 关闭简历">Close ×</button></div><div class="cv-content"><p class="cv-pending"></p></div>';document.body.append(cvDialog);
 // Owner-supplied CV, loaded only when the visitor opens the dialog.
 const cvFile='assets/contact/CV.pdf';
 const cvButton=sheet.querySelector('#contactCV');
 cvButton.onclick=()=>{if(isOpen())return;document.dispatchEvent(new CustomEvent('v5-work-open'));document.dispatchEvent(new CustomEvent('v5-cv-open'));
  const body=cvDialog.querySelector('.cv-content');if(cvFile){const frame=document.createElement('iframe');frame.src=cvFile;frame.title='CV — Yuqing Xiao';const link=document.createElement('a');link.href=cvFile;link.target='_blank';link.rel='noopener';link.textContent=language==='zh'?'新窗口打开 / 下载简历':'Open / download CV';body.replaceChildren(frame,link);}else cvDialog.querySelector('.cv-pending').textContent=language==='zh'?'简历即将补充。':'CV coming soon.';
  cvDialog.showModal();};
 cvDialog.querySelector('.cv-close').onclick=()=>cvDialog.close();
 cvDialog.addEventListener('click',e=>{if(e.target===cvDialog){const r=cvDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cvDialog.close();}});
 cvDialog.addEventListener('close',()=>{document.dispatchEvent(new CustomEvent('v5-cv-close'));cvButton.focus({preventScroll:true});});
 function localize(lang){const j=lang==='zh'?1:0;if(language===lang)return;language=lang;root.setAttribute('aria-label',j?'桌面经历票证与墙面联系海报':'Experience tickets and wall contact poster');tickets.forEach((b,i)=>{const e=experiences[i];b.querySelector('.ticket-kind').textContent=e.kind[j];b.querySelector('strong').textContent=e.org[j];b.querySelector('.ticket-role').textContent=e.role[j];b.querySelector('time').textContent=e.date[j];b.querySelector('.ticket-action').textContent=j?'查看经历 ↗':'READ STORY ↗';b.setAttribute('aria-label',e.org[j]+' | '+e.role[j]);});cvDialog.querySelector('.cv-close').textContent=j?'关闭 ×':'Close ×';}
 return{render({p,dt,motion,lang}){localize(lang);const pose=interiorPose(p),inShop=p>.94;root.hidden=!inShop;if(!pose.tableInteractive)active=-1;
   const models=[];tickets.forEach((b,i)=>{amounts[i]+=((active===i?1:0)-amounts[i])*(motion?1-Math.exp(-dt*12):1);const corners=ticketCorners(i,amounts[i]);if(inShop){models.push(paperModel(corners));projectPlane(b,corners,project,380,300);}else b.hidden=true;b.inert=!pose.tableInteractive;b.tabIndex=pose.tableInteractive?0:-1;b.style.pointerEvents=pose.tableInteractive?'auto':'none';b.style.zIndex=active===i?'12':String(i+1);b.dataset.lift=amounts[i].toFixed(3);});
   if(inShop){projectPlane(sheet,posterCorners(),project,640,840.665);}else sheet.hidden=true;sheet.inert=!pose.contactInteractive;sheet.style.pointerEvents=pose.contactInteractive?'auto':'none';
   const section=pose.section;if(lastSection!==section){lastSection=section;root.dataset.section=section;}return models;
  },get active(){return active;}};
}
