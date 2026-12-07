import {videoProjects} from './video-projects.js';
const params=new URLSearchParams(location.search),id=params.get('project'),lang=params.get('lang')==='en'?'en':'zh',project=videoProjects[id],report=project?.reports?.[0];
if(!report){document.querySelector('#error').hidden=false;document.querySelector('header').hidden=true;}
else{
 const title=({arcane:'Arcane',ponsona:'Ponsona',awaken:'AWAKEN'}[id]||id)+' — '+report.title[lang==='zh'?1:0];document.title=title;document.querySelector('#title').textContent=title;
 const download=document.querySelector('#download');download.href='assets/reports/'+report.file;download.download=report.file;download.textContent=lang==='en'?'Download original PDF':'下载原 PDF';
 const pages=document.querySelector('#pages'),root=document.querySelector('#report');
 for(let i=1;i<=report.pages;i++){const image=document.createElement('img');image.src=`assets/reports/${id}/page-${i}.webp`;image.id='page-'+i;image.alt=title+' — '+(lang==='en'?'Page ':'第 ')+i+(lang==='zh'?' 页':'');image.loading=i===1?'eager':'lazy';image.width=1500;image.height=2121;root.append(image);const option=document.createElement('option');option.value=i;option.textContent=i+' / '+report.pages;pages.append(option);}
 pages.onchange=()=>document.getElementById('page-'+pages.value).scrollIntoView();
 const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)pages.value=entry.target.id.replace('page-','');},{rootMargin:'-80px 0px -55% 0px'});root.querySelectorAll('img').forEach(img=>observer.observe(img));
}
