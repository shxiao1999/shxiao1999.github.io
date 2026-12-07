import {videoProjects} from './video-projects.js';
import {portfolioPages} from './portfolio-pages.js';
import {caffiction} from './caffiction.js';
// Sources: owner-supplied project files and covers, the two CVs and portfolio inventory,
// and named folders under Photos/Work Photos. Unknown slots stay explicit.
const entry=(id,title,type,summary,extra={})=>({id,title,type,summary,media:[],...extra});
export const projects=[
 entry('unchained',['Unchained','Unchained'],['3D animation','三维动画'],['A rock-inspired visual journey exploring freedom, collective movement and emotional release.','以摇滚现场的群体运动与能量，探索自由和情绪释放的三维动画。'],{cover:'unchained/owner-cover.webp',media:['0181.jpg','0200.jpg','0032.jpg','0129.jpg','0103.jpg','0092.jpg'],...portfolioPages.unchained}),
 entry('caffiction',['Caffiction','Caffiction'],['3D animated short','三维动画短片'],['A surreal animated short exploring caffeine dependence, overwork and burnout.','以超现实动画探索咖啡因依赖、过度工作与倦怠。'],{...caffiction}),
 entry('nostalgia',['Nostalgia','Nostalgia'],['3D pop-up book animation','三维立体书动画'],['Childhood memories unfold through familiar objects and animated paper mechanisms.','通过熟悉的童年物件、翻页与立体纸艺机关，展开关于过去的记忆。'],{...videoProjects.nostalgia}),
 entry('within-the-unreal',['Within the Unreal','Within the Unreal'],['Real-Time 3D Animation & Motion Capture','实时 3D 动画与动作捕捉'],['Surrealist paintings become three-dimensional virtual environments, with live-action motion capture bringing the narrative into these imagined spaces.','将超现实主义绘画转化为三维虚拟场景，结合真人动作捕捉，在虚构空间中展开叙事。'],{cover:'within-the-unreal/cover.webp',youtube:'MVMJ4IRsK4c',source:'Owner-supplied project description and YouTube video.'}),
 entry('cruella',['Cruella','Cruella'],['Motion graphics title sequence','MG 动画片头'],['A title sequence combining hand-drawn graffiti, layered graphics and animated transitions.','融合手绘涂鸦、分层图形与动画转场的片头序列。'],{cover:'cruella/cover.webp',youtube:'rC23nPr_3-E',source:'Owner-supplied cover and YouTube video.'}),
 entry('typography',['Experimental Typography','实验字体与海报'],['Experimental type & three posters','实验字体与三张海报'],['Material and light experiments explore letterforms through ink, torn paper, cyanotype and light painting.','通过墨水、手撕纸、蓝晒与光绘实验探索字形，并延伸至海报设计。'],{cover:'typography/portfolio-4.webp',pages:Array.from({length:10},(_,i)=>({file:'typography/portfolio-'+(i+1)+'.webp',caption:['Original portfolio · '+(i+1),'原始作品集 · '+(i+1)]})),source:'Assessment3_TypographyProject_Introduction.pdf'}),
 entry('ponsona',['Ponsona','Ponsona'],['Music video & post-production','MV 与后期制作'],['A collaborative music video developed through storyboarding, filming and post-production.','经过分镜设计、实地拍摄与后期制作完成的小组音乐 MV。'],{...videoProjects.ponsona}),
 entry('arcane',['Arcane — Sound Redesign','双城之战｜声音重新设计'],['Film sound redesign','影视声音重新设计'],['A re-edited sequence with rebuilt foley, effects, ambience and a new audio mix.','重新剪辑影视片段，并重建拟音、音效、环境音与混音。'],{...videoProjects.arcane}),
 entry('whispers',['Whispers to the Past','Whispers to the Past'],['Interactive website & robotic lamp','互动网页与机械臂台灯'],['A web-based conversation with younger versions of myself, translated into a robotic lamp’s movement and light.','通过网页与过去的自己对话，并以机械臂台灯的动作和灯光回应。'],{cover:'whispers.png',media:['whispers.png'],...portfolioPages.whispers}),
 entry('pet-space',['PET SPACE','PET SPACE'],['Physical-digital interaction','实体与数字交互装置'],['A remote pet companionship system using sensing, a portable display and location-specific audio.','结合传感、便携显示与位置相关音频反馈的远程宠物陪伴系统。'],{...portfolioPages['pet-space']}),
 entry('awaken',['AWAKEN | 门启廿载 · 光怪录','AWAKEN | 门启廿载 · 光怪录'],['Interactive architectural projection mapping','交互建筑投影映射'],['An interactive architectural projection mapping project developed for XJTLU’s 20th Anniversary “Light Up the World” campaign. Inspired by Chinese door gods, Zhiguai mythology, shadow puppetry and Suzhou garden aesthetics, AWAKEN transforms the Door of Wisdom into an interactive gateway to a mythical world through sensor-based interaction, digital animation and projection mapping.','为西交利物浦大学 20 周年“Light Up the World”活动创作的交互建筑投影项目。以中国门神、志怪传说、皮影与苏州园林美学为灵感，结合传感交互、数字动画和投影映射，将智慧之门转化为通往神话世界的互动入口。'],{...videoProjects.awaken}),
 entry('aider',['AIDER','AIDER'],['UI app design','UI App 设计'],['A wearable-linked healthcare app concept supporting everyday care for people living with Parkinson’s.','连接可穿戴设备、支持帕金森病患者日常照护的健康应用概念。'],{cover:'aider/cover.webp',reports:[{file:'aider-project.pdf',inline:true,title:['Project presentation','项目展示'],description:['',''],pages:1}],source:'Owner-supplied Project Aider.pdf.'})
];
export const groups=[
 {id:'interactive',title:['Interactive','交互设计'],indices:[8,9,10,11],x:15.85,ys:[3.35,2.75,2.15,1.55],heading:3.98},
 {id:'3d',title:['3D Animation','三维动画'],indices:[0,1,2,3],x:18.8,ys:[3.35,2.75,2.15,1.55],heading:3.98},
 {id:'2d',title:['2D & Graphic Design','二维动画与平面设计'],indices:[4,5],x:21.75,ys:[3.35,2.75],heading:3.98},
 {id:'film',title:['Film & Sound','影像与声音'],indices:[6,7],x:21.75,ys:[1.55,.95],heading:2.18}
];
export const text=(pair,lang)=>pair[lang==='zh'?1:0];
