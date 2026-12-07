import {defaults} from './layout-defaults.js';
const clone=v=>JSON.parse(JSON.stringify(v));
let layout=clone(defaults),savedText='';
export const draftKey='v5-layout-preview';
export const getLayout=()=>clone(layout);
export function previewLayout(value){if(value?.version!==1||!value.projects?.caffiction)return;layout=clone(value);document.dispatchEvent(new CustomEvent('v5-layout-change'));}
async function load(){try{const r=await fetch(new URL('./layout-config.json',import.meta.url),{cache:'no-store'});if(!r.ok)return;const txt=await r.text();if(txt!==savedText){savedText=txt;previewLayout(JSON.parse(txt));}}catch{}}
await load();
addEventListener('storage',e=>{if(e.key===draftKey&&e.newValue){try{previewLayout(JSON.parse(e.newValue));}catch{}}});
if(['127.0.0.1','localhost'].includes(location.hostname))if(['127.0.0.1','localhost'].includes(location.hostname))setInterval(()=>{if(!document.hidden)load();},2500);
export function applyProjectLayout(content,id,lang){
 const c=layout.projects[id];if(!c)return;
 const dialog=content.closest('#workDialog');
 const n=(v,lo,hi,fallback)=>typeof v==='number'&&Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):fallback;
 dialog.style.width=`min(${n(c.width,640,1600,1080)}px,96vw)`;dialog.style.maxWidth='1600px';
 dialog.style.background=/^#[0-9a-f]{6}$/i.test(c.background)?c.background:'#e4d4b5';dialog.style.color=/^#[0-9a-f]{6}$/i.test(c.color)?c.color:'#232b2b';
 content.style.padding=`${n(c.paddingY,0,80,32)}px ${n(c.paddingX,0,100,40)}px 50px`;
 let header=content.querySelector('.case-header');if(!header){header=document.createElement('section');header.className='case-header';const children=[...content.children].filter(el=>el.matches('.work-type,h1,.work-intro'));content.prepend(header);header.append(...children);}
 const nodes={header,meta:content.querySelector('.case-meta'),video:content.querySelector('.case-film'),pages:content.querySelector('.case-process')};
 const visible=(node,value)=>{if(node)node.hidden=value===false;};
 visible(header.querySelector('.work-type'),c.showType);visible(header.querySelector('h1'),c.showTitle);visible(header.querySelector('.work-intro'),c.showIntro);
 visible(nodes.meta,c.showMeta);visible(nodes.video,c.showVideo);visible(nodes.video?.querySelector('.case-section-heading'),c.showVideoHeading);visible(nodes.video?.querySelector('.case-video-note'),c.showVideoNote);
 const title=header.querySelector('h1'),intro=header.querySelector('.work-intro');title.style.fontSize=`clamp(28px,5vw,${n(c.titleSize,28,80,54)}px)`;intro.style.fontSize=n(c.introSize,14,28,19)+'px';
 title.textContent=(lang==='zh'?c.titleZh:c.titleEn)||'Caffiction';intro.textContent=(lang==='zh'?c.summaryZh:c.summaryEn)||'';
 for(const [i,key] of (c.order||defaults.projects.caffiction.order).entries())if(nodes[key])nodes[key].style.order=i;
 const gallery=content.querySelector('.case-pages');if(gallery){gallery.style.gap=n(c.pageGap,0,100,0)+'px';gallery.style.width=n(c.imageWidth,50,100,100)+'%';gallery.style.alignSelf='center';
  for(const [i,page]of(c.pages||[]).entries()){const figure=[...gallery.children].find(el=>el.dataset.file===page.file);if(figure){figure.style.order=i;figure.hidden=page.visible===false;}}
 }
}
export function clearProjectLayout(content){const dialog=content.closest('#workDialog');for(const k of ['width','maxWidth','background','color'])dialog.style[k]='';content.style.padding='';delete content.dataset.layoutProject;}
