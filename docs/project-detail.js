export function renderCaseStudy(content,p,lang){
 const t=pair=>pair[lang==='zh'?1:0];
 const add=(tag,value,parent=content,className='')=>{const el=document.createElement(tag);if(value)el.textContent=value;if(className)el.className=className;parent.append(el);return el;};
 content.classList.add('case-study');
 if(p.meta?.length){
 const meta=add('dl','',content,'case-meta');
 for(const item of p.meta){const row=add('div','',meta);add('dt',t(item.label),row);add('dd',t(item.value),row);}
 }
 if(p.youtube){
 const videoSection=add('section','',content,'case-film');
 const heading=add('div','',videoSection,'case-section-heading');add('h2',t(['Watch the film','观看短片']),heading);
 const link=add('a',t(['Watch on YouTube ↗','在 YouTube 观看 ↗']),heading);link.href='https://www.youtube.com/watch?v='+p.youtube;link.target='_blank';link.rel='noopener noreferrer';
 const video=add('div','',videoSection,'case-video');
 const play=add('button','',video,'case-play');play.type='button';play.setAttribute('aria-label',t(['Play ','播放 '])+t(p.title));
 if(p.cover){const poster=add('img','',play);poster.src='assets/work/'+p.cover;poster.alt='';poster.width=1280;poster.height=720;}
 add('span',t(['▶ Play film','▶ 播放短片']),play);
 play.onclick=()=>{const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+p.youtube+'?autoplay=1&rel=0';frame.title=t(p.title)+' — '+t(['full film','完整短片']);frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';video.replaceChildren(frame);};
 add('p',t(['If the player is unavailable, use the YouTube link above.','若播放器无法加载，可使用上方链接在 YouTube 观看。']),videoSection,'case-video-note');
 }
 if(p.reports?.length){
 const reports=add('section','',content,'case-reports');
 for(const report of p.reports){
 const row=add('div','',reports,'case-report');add('h2',t(report.title),row);add('p',t(report.description),row);
 const links=add('div','',row,'case-report-links');
 if(!report.inline){const read=add('a',t(['Read report ↗','阅读报告 ↗']),links);read.href='report.html?project='+encodeURIComponent(p.id)+'&lang='+lang;read.target='_blank';read.rel='noopener';}
 const download=add('a',t(['Download PDF','下载 PDF']),links);download.href='assets/reports/'+report.file;download.download=report.file;
 add('span',report.pages+' '+t(['pages · PDF','页 · PDF']),links);
 if(report.inline){
  const gallery=add('div','',row,'work-gallery case-pages case-report-pages');
  for(let i=1;i<=report.pages;i++){
   const figure=add('figure','',gallery),a=add('a','',figure);a.href='assets/reports/'+p.id+'/page-'+i+'.webp';a.target='_blank';a.rel='noopener';
   const caption=t(report.title)+' — '+t(['Page ','第 '])+i+t(['',' 页']);a.setAttribute('aria-label',caption+' — '+t(['Open full-size image','打开大图']));
   const img=add('img','',a);img.src=a.href;img.alt=caption;img.loading=i===1?'eager':'lazy';img.width=1800;img.height=2546;
  }
 }
 }
 }
 if(p.pages?.length){
 const process=add('section','',content,'case-process');
 const gallery=add('div','',process,'work-gallery case-pages');
 for(const page of p.pages){
  const figure=add('figure','',gallery);figure.dataset.file=page.file;const a=add('a','',figure);a.href='assets/work/'+page.file;a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',t(page.caption)+' — '+t(['Open full-size image','打开大图']));
  const img=add('img','',a);img.src=a.href;img.alt=t(p.title)+' — '+t(page.caption);img.loading='lazy';img.width=2400;img.height=1343;
 }
 }
}
