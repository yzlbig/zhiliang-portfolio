const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const details=$('#details');
const works={
 phox:['第一作者 · A 类国际会议 Oral','PHOXRefiner','2025.09 – 2026.05','实验标签稀缺，直接生成完整分子又容易改变重要的核心骨架。如何保留原有结构，同时找出更有价值的配体？','我把任务限定为在反应条件和参考骨架约束下编辑 R 位点片段。生成候选后，用双编码打分器给出反馈，再将筛选结果用于下一轮迭代。','Top-1 推荐得分达到 0.9682，Top-10 得分从最强基线的 0.4679 提升至 0.9437。'],
 retro:['第二作者 · SCI Q1 已发表','RetroMPA','2024.10 – 2025.07','已有模型更多依赖反应数据中的统计规律。怎样在保留原有模型结构的同时，让预测利用化学知识？','我参与设计多模态增强框架。先让模型学习分子结构与化学描述之间的联系，再通过分子解码器和近邻检索把预测结果映射回真实分子。','在 USPTO-50K 上，8 个模型的 Top-1 准确率平均提升 5.50 个百分点。在 USPTO-Full 上，2 个模型平均提升 2.03 个百分点。团队还通过湿实验验证了 3 种反应中的新底物组合。'],
 edit:['科技部 2030 人工智能重大项目','化学大模型知识编辑','2024.10 – 2025.10','模型里的化学知识会过时，全量重训成本又很高。如何只更新需要改变的知识，并尽可能保留已有能力？','在与浙江大学、百度的联合课题中，我构建知识编辑数据集，用因果追踪定位目标 MLP 层，进行局部权重更新，再评估编辑后的模型在下游任务中的表现。','知识编辑稳定性从 66.93% 提升到 98.88%。项目阶段成果通过科技部中期检查。']
};
const figures={
 desk:{src:'workbenches.png',title:'豆姐工作台',source:'电脑版',alt:'豆姐工作台列表，红色箭头指向求职发展工作台和高校学生工作台'},
 phox:{src:'phoxrefiner.png',source:'论文图 1',alt:'PHOXRefiner 的片段生成、双编码器打分和筛选反馈闭环',caption:'左侧只替换指定位置的片段，保留核心骨架。右上方的双编码器给候选配体打分，右下方的筛选模块兼顾得分与结构多样性，为下一轮训练挑选样本。'},
 retro:{src:'retrompa.png',source:'论文图 2',alt:'RetroMPA 的多模态预训练、反应物预测与近邻检索三个阶段',caption:'从上往下看，Mol-Former 先把分子结构和化学描述对齐。解码器根据产物和已有反应物预测下一个反应物的向量，再从分子库里找出最接近的分子。'},
 edit:{src:'knowledge-edit.png',source:'项目示意图',alt:'化学大模型知识编辑的两阶段更新与合并流程',caption:'左边的红色标记是模型原先的错误预测。先更新与这条知识有关的参数，再把改动合并到模型中。右侧的绿色标记表示更新后的答案与目标一致。'}
};
const viewer=$('#viewer'),port=$('.zoom-port'),full=$('#full-figure');
let zoomLevel=1,pan=null;
function applyZoom(level,x=port.clientWidth/2,y=port.clientHeight/2){
 const relX=(port.scrollLeft+x-full.offsetLeft)/Math.max(full.offsetWidth,1);
 const relY=(port.scrollTop+y-full.offsetTop)/Math.max(full.offsetHeight,1);
 zoomLevel=Math.min(6,Math.max(1,level));
 const ratio=full.naturalWidth/full.naturalHeight;
 full.style.width=Math.floor(Math.min(port.clientWidth,port.clientHeight*ratio)*zoomLevel)+'px';
 port.scrollLeft=full.offsetLeft+relX*full.offsetWidth-x;
 port.scrollTop=full.offsetTop+relY*full.offsetHeight-y;
 $('#zoom-out').disabled=zoomLevel===1;
 $('#zoom-in').disabled=zoomLevel===6;
 $('#zoom-fit').textContent=zoomLevel===1?'全图':Math.round(zoomLevel*100)+'%';
 port.classList.toggle('zoomed',zoomLevel>1);
}
function showFigure(key,initial=1){
 const f=figures[key];
 $('#viewer-title').textContent=f.title||works[key][1];
 $('#viewer-source').textContent=f.source;
 full.alt=f.alt;
 full.onload=()=>{if(viewer.open)applyZoom(initial)};
 full.src=f.src;
 viewer.showModal();
 if(full.complete&&full.naturalWidth)applyZoom(initial);
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-zoom]');
 if(button)showFigure(button.dataset.zoom);
});
$('#exit-viewer').onclick=()=>viewer.close();
$('#zoom-in').onclick=()=>applyZoom(zoomLevel*1.5);
$('#zoom-out').onclick=()=>applyZoom(zoomLevel/1.5);
$('#zoom-fit').onclick=()=>applyZoom(1);
viewer.addEventListener('keydown',e=>{
 if(['+','=','-','0'].includes(e.key)&&!e.ctrlKey&&!e.metaKey){
  e.preventDefault();applyZoom(e.key==='0'?1:zoomLevel*(e.key==='-'?1/1.5:1.5));
 }
});
viewer.addEventListener('click',e=>{
 const rect=viewer.getBoundingClientRect();
 if(e.target===viewer&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))viewer.close();
});
port.addEventListener('dblclick',e=>{
 const rect=port.getBoundingClientRect();
 applyZoom(zoomLevel===1?2.5:1,e.clientX-rect.left,e.clientY-rect.top);
});
port.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='mouse'||e.button!==0||zoomLevel===1||e.target!==full)return;
 port.setPointerCapture(e.pointerId);
 pan={x:port.scrollLeft+e.clientX,y:port.scrollTop+e.clientY};
});
port.addEventListener('pointermove',e=>{
 if(!pan||!port.hasPointerCapture(e.pointerId))return;
 port.scrollLeft=pan.x-e.clientX;port.scrollTop=pan.y-e.clientY;
});
port.onlostpointercapture=()=>pan=null;
new ResizeObserver(()=>{if(viewer.open&&full.naturalWidth)applyZoom(zoomLevel)}).observe(port);
function putFigure(img,key){
 img.alt=figures[key].alt;
 img.src=figures[key].src;
}
putFigure($('#figure-lesson img'),'phox');
function insertFigure(key){
 const f=figures[key],panel=document.createElement('figure');
 panel.className='paper-panel';
 panel.innerHTML='<button class="paper-preview" data-zoom="'+key+'" aria-label="放大'+works[key][1]+'框架图"><img alt=""></button><figcaption><div><b>'+f.source+'</b><button class="textbtn" data-zoom="'+key+'">'+icon('enlarge')+'放大查看</button></div>'+f.caption+'</figcaption>';
 putFigure(panel.querySelector('img'),key);
 $('#detail-content time').after(panel);
}
const prs=[['16110','修复张量并行下的 MXFP4 scale 分片与加载问题'],['14607','排查 Gemma 4 MoE 量化和融合算子的兼容问题'],['15806','对齐量化配置与初始化逻辑']];
function showDetail(key){
 let html;
 if(key==='open'){
  $('#detail-type').textContent='GitHub · 开源贡献';
  html='<h2 id="detail-title">推理框架开源贡献</h2><p>我在适配 Gemma 4 时提交的 3 个 Pull Request。</p>'+prs.map(([num,desc])=>'<a class="pr-link" href="https://github.com/vllm-project/vllm-ascend/pull/'+num+'" target="_blank" rel="noopener noreferrer">'+icon('pr')+'<span><b>#'+num+'</b>'+desc+'</span></a>').join('');
 }else{
  const [type,name,dates,why,how,outcome]=works[key];
  $('#detail-type').textContent=type;
  html='<h2 id="detail-title">'+name+'</h2><time>'+dates+'</time><h3>研究问题</h3><p>'+why+'</p><h3>我的工作</h3><p>'+how+'</p><h3>研究结果</h3><p class="result">'+outcome+'</p>';
 }
 $('#detail-content').innerHTML=html;
 details.classList.toggle('has-figure',!!figures[key]);
 if(figures[key])insertFigure(key);
 details.showModal();details.scrollTop=0;
}
$$('[data-detail]').forEach(b=>b.onclick=()=>showDetail(b.dataset.detail));
$('#close').onclick=()=>details.close();
details.addEventListener('click',e=>{if(e.target!==details)return;const b=details.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)details.close()});
const nav=$('#nav'),burger=$('#hamburger'),links=$$('#nav a'),sections=links.map(a=>$(a.hash));
function menu(open){
 nav.classList.toggle('open',open);burger.setAttribute('aria-expanded',open);burger.setAttribute('aria-label',open?'关闭导航':'打开导航');burger.innerHTML=icon(open?'closeIcon':'menu');
}
burger.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes(burger)&&nav.classList.contains('open'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);burger.focus()}});
let prev=-1;
function mark(){
 if($('#portfolio').hidden)return;
 let idx=0;
 sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.31)idx=i});
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)idx=sections.length-1;
 if(idx===prev)return;
 links.forEach((l,i)=>i===idx?l.setAttribute('aria-current','location'):l.removeAttribute('aria-current'));prev=idx;
}
function route(){
 let tutorial=location.hash==='#tutorial';
 let changed=$('#guide').hidden===tutorial;
 menu(false);if(viewer.open)viewer.close();if(details.open)details.close();
 $('#guide').hidden=!tutorial;$('#portfolio').hidden=tutorial;
 document.body.classList.toggle('guide-mode',tutorial);
 document.title=tutorial?'用豆姐制作个人简历网站 · 实操教程':'心跳收藏家 · AI Infra 算法工程师';
 const link=$('.guide-link');link.href=tutorial?'#about':'#tutorial';link.innerHTML=tutorial?icon('layers')+'返回个人简历':icon('book')+'豆姐制作教程';
 if(changed){window.scrollTo({top:0,behavior:'instant'});if(tutorial){$('#guide h1').focus({preventScroll:true});requestAnimationFrame(()=>{if(!$('#guide').hidden)window.scrollTo({top:0,behavior:'instant'})})}else{const section=sections.find(s=>s.id===location.hash.slice(1));if(section)section.scrollIntoView({behavior:'instant'})}}
 mark();
}
addEventListener('hashchange',route);addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);route();
const variations=[
 '我想找技术研发岗位，请讲清技术难点、我的做法和结果。',
 '我想找产品运营岗位，请写清我为谁解决了什么问题，效果怎么样。',
 '我想找创意设计岗位，请突出代表作品、设计思路和我负责的部分。',
 '请从简历里挑出最能代表我的两段经历。'
];
let bench=0,direction=3;
function setGuideText(){
 const student=bench===1;
 $('#desk-name').textContent=student?'高校学生工作台':'求职发展工作台';
 $$('.desk-choice').forEach((b,i)=>b.setAttribute('aria-pressed',i===bench));
 $$('.choices button').forEach((b,i)=>b.setAttribute('aria-pressed',i===direction));
 const focus=student?'优先展示课程项目、比赛和校园经历。':'优先展示实习、工作经历和项目成果。';
 $('#prompt1').textContent='用我的简历做一个中文个人网站。'+focus+variations[direction]+'\n开头放姓名和一句自我介绍，点开项目能看到我做了什么、结果如何。只用我提供的事实。\n用蓝紫渐变背景，字号大一点，手机上也好读。请直接给我一个叫 index.html 的文件，下载后双击就能看，所有内容都放在这一个文件里。';
 $('#prompt2').textContent='请把项目移到自我介绍下面。每个项目先显示一句成果，点开再看细节。其他地方保持原样，把更新后的 index.html 发给我。';
 const name=$('#project-name').value.trim();
 const subject=name?'「'+name+'」':'简历里和这张图对应的';
 $('#prompt3').textContent='请把刚发的图片放进'+subject+'项目的详情里。图下用一句话解释重点，点图可以放大。把图片也存进网页文件，发我新版 index.html，断网打开也能看到图。';
}
$$('.choices button').forEach((b,i)=>b.onclick=()=>{direction=i;setGuideText()});
$$('.desk-choice').forEach((b,i)=>b.onclick=()=>{bench=i;setGuideText()});
$('#project-name').oninput=setGuideText;
setGuideText();
let timer;function showTip(s){let t=$('#toast');t.textContent=s;t.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('show'),2600)}
$$('.copy').forEach(b=>b.onclick=async()=>{
 const el=document.getElementById(b.dataset.copy);
 try{await navigator.clipboard.writeText(el.textContent)}
 catch{const sel=window.getSelection(),r=document.createRange();r.selectNodeContents(el);sel.removeAllRanges();sel.addRange(r);
  let done=false;try{done=document.execCommand('copy')}catch{}if(!done){showTip('已选中文字，请手动复制');return}sel.removeAllRanges()}
 showTip('已复制提示词');b.innerHTML=icon('copy')+'已复制';setTimeout(()=>b.innerHTML=icon('copy')+'复制提示词',1800);
});
$('#export-prompts').onclick=()=>{
 const title=$('.choices [aria-pressed="true"]').textContent+' · 个人网站提示词';
 const data=title+'\n打开豆姐电脑版，点工作 → 工作台 → 搜索「'+$('#desk-name').textContent+'」→ 使用。\n\n1. 附上简历，发送这段话\n'+$('#prompt1').textContent+'\n\n2. 下载并双击 index.html，想调整顺序时再发\n'+$('#prompt2').textContent+'\n\n3. 想加图时，附上图片再发\n'+$('#prompt3').textContent+'\n\n4. 想分享链接时，查看教程里的 GitHub Pages 步骤\nhttps://yzlbig.github.io/zhiliang-portfolio/#tutorial';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/plain;charset=utf-8'}));a.download=title+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
function diagram(target,html){
 $(target).innerHTML='<svg aria-hidden="true" viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice">'+html+'</svg>'
}
let molecule='',flow='',wave='';
for(let j=0;j<17;j++){
 for(let k=0;k<8;k++)molecule+='<circle cx="'+(j*26-8)+'" cy="'+(k*26+7)+'" r="1" fill="#46739a" opacity=".35" stroke="none"/>';
}
const nodes=[[110,118],[110,76],[147,55],[184,76],[184,118],[147,139],[221,55],[258,76],[258,118],[221,139],[296,55],[333,76],[73,55],[296,16],[73,15],[35,77]];
for(const [i,j] of [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[3,6],[6,7],[7,8],[8,9],[9,4],[7,10],[10,11],[1,12],[10,13],[12,14],[12,15]]){
 molecule+='<path stroke="#61b4ff" opacity=".8" stroke-width="2" d="M'+nodes[i].join(' ')+'L'+nodes[j].join(' ')+'"/>';
}
nodes.forEach(([x,y],i)=>{let c=[1,3,7,10,6].includes(i)?'#80ebff':'#71a6ff';molecule+='<circle cx="'+x+'" cy="'+y+'" r="10" stroke="none" fill="'+c+'" opacity=".12"/><circle cx="'+x+'" cy="'+y+'" r="4.5" stroke="'+c+'" fill="#132e65"/>'});
diagram('#mol',molecule);
for(let i=0;i<23;i++){
 const y=14+i*6.5;flow+='<path d="M-10 '+y+' C100 '+y+' 110 '+(160-y)+' 190 86S300 '+(2*y-80)+' 410 '+y+'" stroke="'+(i%4===0?'#94ffee':'#25cabe')+'" opacity="'+(.25+.5*Math.sin(Math.PI*i/23))+'" stroke-width="1.1"/>';
}
diagram('#flow',flow);
for(let j=0;j<22;j++){
 let pts=[];for(let x=0;x<=410;x+=4){
 const y=100+j*2.7-90*Math.exp(-Math.pow((x-210+j*2)/61,2))+Math.sin(x/30+j*.18)*15;
 pts.push(x+','+y.toFixed(1))
 }
 wave+='<polyline points="'+pts.join(' ')+'" stroke="#a8a1ff" stroke-width="1.12" opacity="'+(.85-.027*j)+'"/>';
}
diagram('#wave',wave);
for(const card of $$('.work[data-detail]')){
 const img=new Image();
 img.loading='lazy';img.decoding='async';img.setAttribute('aria-hidden','true');
 putFigure(img,card.dataset.detail);
 card.querySelector('.diagram').append(img);
}

// Keep the accelerator artwork and the circuit overlay in the same coordinate system.
const canvas=$('#spark'),ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const art=$('.stage .art'),stage=$('.stage'),switcher=$('.motion-control'),root=document.documentElement;
const progress=$('.reading-progress');
let paused=false,seen=false,tick=0,last=0,elapsed=0,boost=-1e5;
let px=0,py=0,dx=0,dy=0;
const W=1672,H=941;
canvas.width=W;canvas.height=H;
const wires=[
 [[220,444],[460,556],[559,556],[722,482]],
 [[315,699],[501,608],[599,608],[760,534]],
 [[485,766],[649,684],[649,642],[815,562]],
 [[648,874],[779,810],[779,749],[898,687]],
 [[729,939],[864,858],[864,799],[985,741]],
 [[1107,810],[1110,887],[1180,921]],
 [[1231,741],[1352,801],[1352,872],[1477,935]],
 [[1290,698],[1458,781],[1458,826],[1659,924]],
 [[1379,610],[1508,676],[1564,676],[1672,733]],
 [[1667,578],[1560,526],[1490,526],[1442,500]],
 [[1672,425],[1603,425],[1519,469]],
 [[1670,232],[1591,266],[1534,266]],
 [[1055,559],[1012,540],[631,357],[574,327]],
 [[1090,570],[1176,529],[1535,340],[1579,316]],
 [[585,300],[897,170],[1060,105],[1264,187],[1548,301]]
];
const routes=wires.map(route=>{
 let total=0;
 let pts=route.map(([x,y],i)=>{
  if(i)total+=Math.hypot(x-route[i-1][0],y-route[i-1][1]);
  return{x,y,offset:total}
 });
 return {pts,total}
});
function along(r,at){
 let i=1;while(i<r.pts.length-1&&r.pts[i].offset<at)i++;
 const a=r.pts[i-1],b=r.pts[i],u=Math.min(1,Math.max(0,(at-a.offset)/(b.offset-a.offset)));
 return [a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u];
}
const emblem=new Path2D('M942 222 L1080 298 L1219 221 L1219 263 L1109 326 L1109 382 L1054 413 L1054 326 L942 263 Z');
const cap=new Path2D('M582 298 L1059 104 L1084 107 L1565 303 L1091 545 L1056 540 Z');
function shine(shape,x,r,w,d){
 ctx.save();ctx.clip(shape);const g=ctx.createLinearGradient(x,0,x+r,r*.35);
 g.addColorStop(0,'rgba(133,208,255,0)');g.addColorStop(.45,'rgba(145,210,255,'+w+')');g.addColorStop(.54,'rgba(241,251,255,'+d+')');g.addColorStop(1,'rgba(95,162,255,0)');
 ctx.fillStyle=g;ctx.fillRect(555,95,1050,460);ctx.restore()
}
function draw(ms){
 const sec=ms/1000;
 const burst=Math.exp(-Math.max(0,(ms-boost))/840);
 ctx.clearRect(0,0,W,H);
 ctx.globalCompositeOperation='lighter';
 const drift=Math.sin(sec*1.3)*4;
 dx+=(px-dx)*.07;dy+=(py-dy)*.07;
 art.style.setProperty('--dx',dx.toFixed(2)+'px');art.style.setProperty('--dy',(dy+drift).toFixed(2)+'px');
 const flare=ctx.createRadialGradient(1090,637,7,1090,637,318);
 flare.addColorStop(0,'rgba(38,177,255,'+(.15+.09*Math.sin(sec*2.4)+burst*.33)+')');
 flare.addColorStop(1,'rgba(2,88,255,0)');ctx.fillStyle=flare;ctx.fillRect(755,318,650,624);
 const gleam=((sec+1.1)%5.9)*424+32;
 if(gleam<1640){shine(cap,gleam,320,.09,.16);shine(emblem,gleam+74,165,.42,.96)}
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const [idx,r] of routes.entries()){
  const phase=(sec/(2.4+idx%4*.56)+idx*.284)%1;
  const head=phase*(r.total+146),tail=Math.max(0,head-132);
  if(tail>=r.total)continue;
  const a=along(r,tail),b=along(r,head);
  const light=ctx.createLinearGradient(...a,...b);light.addColorStop(0,'#005bff00');light.addColorStop(.72,'#2bafff99');light.addColorStop(1,'#c1faff');
  ctx.beginPath();ctx.moveTo(...a);for(const p of r.pts)if(p.offset>tail&&p.offset<head)ctx.lineTo(p.x,p.y);
  ctx.lineTo(...b);ctx.strokeStyle=light;
  const level=Math.min(1,(r.total-tail)/96,head/68);
  ctx.globalAlpha=level*.2;ctx.lineWidth=10;ctx.stroke();
  ctx.globalAlpha=level*(idx<12?.96:.75);ctx.lineWidth=2.7;ctx.stroke();
  ctx.beginPath();ctx.arc(...b,3.3+burst*2.3,0,2*Math.PI);ctx.fillStyle='#e5ffff';ctx.fill();
 }
 ctx.globalAlpha=1;
 for(let i=0;i<77;i++){
  const x=393+((i*389)%1257)+Math.sin(sec*.6+i)*9,y=((i*619-sec*(14+i%20))%900+900)%900;
  if(x>551&&x<1590&&y>105+Math.abs(x-1066)*.39&&y<831-Math.abs(x-1080)*.54)continue;
  let glow=Math.pow((1+Math.sin(i*316+sec*1.68))/2,2)*.83;
  ctx.fillStyle='rgba(94,205,255,'+glow+')';ctx.beginPath();ctx.arc(x,y,i%3*.82+.78,0,Math.PI*2);ctx.fill()
 }
 if(ms-boost<1500){
  const f=(ms-boost)/1500;
  ctx.lineWidth=2;ctx.strokeStyle='rgba(138,218,255,'+(.78*(1-f))+')';
  ctx.beginPath();ctx.ellipse(1077,547,210+590*f,98+276*f,0,0,Math.PI*2);ctx.stroke();
  ctx.save();ctx.globalAlpha=burst*.75;ctx.fillStyle='#6ac8ff';ctx.fill(emblem);ctx.restore();
 }
}
function frame(t){
 if(!seen||paused||motion.matches||document.hidden){tick=0;last=0;return}
 const dt=last?t-last:32;
 if(dt>25){last=t;elapsed+=Math.min(dt,62);draw(elapsed)}
 tick=requestAnimationFrame(frame)
}
function start(){if(!tick&&seen&&!paused&&!motion.matches&&!document.hidden)tick=requestAnimationFrame(frame)}
new IntersectionObserver(([e])=>{seen=e.isIntersecting;start()}).observe(art);
stage.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||paused||motion.matches)return;
 const r=art.getBoundingClientRect();
 px=(.64-(e.clientX-r.x)/r.width)*19;py=(.5-(e.clientY-r.y)/r.height)*17;
});
stage.addEventListener('pointerleave',()=>{px=py=0});
stage.addEventListener('pointerdown',e=>{
 if(e.target.closest('.intro,button,a')||paused||motion.matches)return;
 boost=elapsed;
});
switcher.onclick=()=>{
 paused=!paused;
 root.classList.toggle('paused',paused);switcher.title=paused?'播放动效':'暂停动效';switcher.setAttribute('aria-label',switcher.title);
 switcher.innerHTML=paused?'<svg viewBox="0 0 24 24"><path d="M7 4 20 12 7 20Z" fill="currentColor"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="3"/></svg>';
 start()
};
motion.addEventListener('change',()=>{if(motion.matches){art.style.removeProperty('--dx');art.style.removeProperty('--dy')}start()});
document.addEventListener('visibilitychange',start);
function trackScroll(){progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,root.scrollHeight-innerHeight)))+')'}
addEventListener('scroll',trackScroll,{passive:true});new ResizeObserver(trackScroll).observe(document.body);
for(const el of $$('.work,.metrics')){
 el.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||motion.matches||paused)return;
  const r=el.getBoundingClientRect(),x=e.clientX-r.x,y=e.clientY-r.y;
  el.style.setProperty('--mx',x+'px');el.style.setProperty('--my',y+'px');
  el.style.setProperty('--rx',(3.5-y/r.height*7)+'deg');el.style.setProperty('--ry',(x/r.width*8-4)+'deg')
 })
}
const sectionObserver=new IntersectionObserver(es=>{for(const e of es)e.target.classList.toggle('in-view',e.isIntersecting)},{rootMargin:'45px'});
$$('.block').forEach(el=>sectionObserver.observe(el));
const reveals=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(!e.isIntersecting)continue;
  const el=e.target;
  el.classList.add('appear');
  if(el.matches('.metrics>div')&&!motion.matches&&!paused){
   const dd=el.querySelector('dd'),node=dd.firstChild,original=node.nodeValue;
   // Animate upward into the exact value rather than flashing invented scores.
   if(original.trim())dd.animate([{opacity:.35,transform:'translateY(12px)',filter:'blur(4px)'},{opacity:1,transform:'translateY(0)',filter:'blur(0)'}],{duration:680,easing:'cubic-bezier(.15,.78,.2,1)'});
  }
  reveals.unobserve(el)
 }
},{threshold:.08});
$$('.metrics>div,.section-title,.job,.work,.schools article,.other,.lesson article').forEach(el=>{
 if(el.matches('.metrics>div,.work,.schools article'))el.style.setProperty('--delay',Array.from(el.parentNode.children).indexOf(el)*95+'ms');
 reveals.observe(el);
});
$$('#mol circle[r="10"], #wave polyline').forEach((el,i)=>el.style.animationDelay=(-i*.18)+'s');
$$('#flow path').filter((e,i)=>i%5===1).forEach((el,i)=>{
 let pulse=el.cloneNode();pulse.setAttribute('pathLength','1');pulse.setAttribute('class','trace');
 pulse.style.cssText='animation-delay:-'+(i*.59)+'s;stroke:#bbfff6;color:#39fbe2;opacity:.84;stroke-width:1.5';
 el.parentNode.append(pulse)
});
$$('.choices button').forEach(el=>el.addEventListener('click',()=>{
 const p=$('#prompt1');p.classList.remove('changed');void p.offsetWidth;p.classList.add('changed')
}));
// One lightweight field for the entire page. Pre-render the soft lights once;
// only the curves and their positions change on each animation frame.
function mountSky(){
 const sky=$('.sky'),surface=$('#aurora'),g=surface.getContext('2d');
 if(!g)return;
 let w=0,h=0,ratio=1,clock=0,prev=0,raf=0,x=.54,y=.49,tx=x,ty=y,scroll=0;
 function haze(hue){
  const tile=document.createElement('canvas');tile.width=tile.height=384;
  const pen=tile.getContext('2d'),grad=pen.createRadialGradient(192,192,0,192,192,192);
  for(const [p,a] of [[0,1],[.22,.78],[.52,.33],[.74,.10],[1,0]])grad.addColorStop(p,'rgba('+hue+','+a+')');
  pen.fillStyle=grad;pen.fillRect(0,0,384,384);return tile;
 }
 const sea=haze('12,189,246'),violet=haze('128,71,255'),skyBlue=haze('50,108,255'),ice=haze('85,253,250');
 function spot(tile,cx,cy,rx,ry,strength){
  g.globalAlpha=strength;g.drawImage(tile,(cx-rx)*w,(cy-ry)*h,2*rx*w,2*ry*h)
 }
 const stars=Array.from({length:156},(_,i)=>({
  x:((i*193.43+Math.cos(i)*347+420)%997)/997,y:((i*76.124+Math.sin(i)*417+473)%769)/769,
  r:i%14===0?1.65:i%5===0?1.18:.68,phase:i*3.431
 }));
 function silk(id,t,u,v){
  const slim=w<800,step=slim?23:34;
  const weight=(slim?.78:1)*(1-scroll*.59);
  const grad=g.createLinearGradient(0,0,w,0);
  const colors=id===0?['#74e9ff','#6fcaff','#52d9ff','#9873ff','#b88dff']:
    id===1?['#6dffff','#3fc1ff','#6c9cff','#a882ff','#efabff']:['#589cff','#7191ff','#62f9ff','#47e6ff','#e89bff'];
  colors.forEach((col,i)=>grad.addColorStop(i/4,col));
  const a=Math.sin(t*.64+id),b=Math.sin(t*.41+id*1.67),c=Math.sin(t*.52+id*.75);
  const left=slim?.61:.53;
  function path(q){
   g.beginPath();
   if(id===0){
    g.moveTo(-.12*w,h*(.27+a*.053+q*.11+v));
    g.bezierCurveTo((.13+u)*w,(q*.18-.11+c*.085)*h,(.32+u)*w,(.30-q*.22+a*.062)*h,.66*w,(-.14+b*.12+q*.2)*h);
    g.bezierCurveTo(.82*w,-.30*h,.92*w,(.34+c*.1)*h,1.13*w,(.18+q*.19)*h)
   }else if(id===1){
    g.moveTo(-.13*w,h*(left-.2+q*.19+a*.09+v));
    const mid=.607+b*.068+v+q*.015,slope=.074+c*.055+q*.14;
    g.bezierCurveTo((.12+u)*w,(left+.37+b*.05-q*.06)*h,.36*w,(mid+slope)*h,.62*w,mid*h);
    g.bezierCurveTo(.802*w,(mid-slope*.7)*h,.95*w,(.73+a*.07+q*.13)*h,1.13*w,(1.03+b*.12-q*.28)*h)
   }else{
    g.moveTo(-.06*w,(1.14+q*.3)*h);
    const mid=.59+b*.065+q*.05+v,slope=.104-c*.08+q*.1;
    g.bezierCurveTo(.31*w,(.94+b*.053-q*.23)*h,.44*w,(mid+slope)*h,.66*w,mid*h);
    g.bezierCurveTo(.88*w,(mid-slope)*h,(.94+u)*w,(.1+b*.11+q*.24)*h,1.09*w,(.24+q*.19+a*.10)*h)
   }
  }
  g.strokeStyle=grad;
  // Fine filaments converge on a bright ridge, then fade into the sky.
  for(let n=0;n<step;n++){
   const q=n/(step-1),bend=q*q*.84+q*.16;
   path(bend);
   if(!n){
    for(const [size,strength] of [[50,.016],[30,.028],[14,.046],[6,.065]]){
     g.lineWidth=size;g.globalAlpha=strength*weight;g.stroke()
    }
   }
   g.globalAlpha=(.037+.21*(1-q)**2)*(id===0?.65:.96)*weight;
   g.lineWidth=n===0?1.4:Math.max(.48,1.0-q*.46);
   g.stroke()
  }
 }
 function render(){
  const t=clock/1000,slim=w<800;
  const u=(x-.5)*.095,v=(y-.5)*.064-scroll*.015;
  g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);
  g.globalCompositeOperation='lighter';
  spot(sea,.1+.11*Math.sin(t*.30)+u,-.03+.086*Math.cos(t*.42),.44,.43,.38);
  spot(skyBlue,.5+.24*Math.sin(t*.27),.36+v,.50,.62,.26);
  spot(violet,.87+.16*Math.cos(t*.38)+u,.12+.11*Math.sin(t*.27),.43,.56,.55);
  spot(ice,.06+.14*Math.cos(t*.34),.80+.1*Math.sin(t*.43)+v,.53,.27,.23);
  spot(violet,.58+.17*Math.sin(t*.35),.97+.09*Math.cos(t*.4),.39,.4,.46);
  spot(sea,.95,.54+Math.cos(t*.4)*.16,.26,.44,.32);
  spot(skyBlue,x,y,slim?.58:.26,.33,.14);
  silk(0,t,u,v);silk(1,t,u,v);silk(2,t,u,v);
  for(let i=0;i<(slim?67:stars.length);i++){
   const star=stars[i],f=.5+.5*Math.sin(t*(.55+i%3*.17)+star.phase);
   const sx=((star.x+.006*Math.cos(t*.22+star.phase)+u*.25+1)%1)*w,
    sy=((star.y-t*.003*(1+i%3*.35)+v*.6-scroll*.017+2)%1+1)%1*h;
   if(i%5===0){g.globalAlpha=.28*f;g.drawImage(ice,sx-5,sy-5,10,10)}
   g.globalAlpha=(.13+f*.61)*(slim?.74:1);g.fillStyle=i%3?'#9ddaff':'#ffffff';
   g.beginPath();g.arc(sx,sy,star.r*(.7+.3*f),0,Math.PI*2);g.fill()
  }
  g.globalAlpha=1;
 }
 function resize(){
  w=sky.clientWidth;h=sky.clientHeight;
  ratio=Math.min(window.devicePixelRatio||1,1.6,Math.sqrt(1850000/Math.max(1,w*h)));
  surface.width=Math.round(w*ratio);surface.height=Math.round(h*ratio);
  g.setTransform(ratio,0,0,ratio,0,0);render();
 }
 function animate(time){
  raf=0;
  if(paused||motion.matches||document.hidden){prev=0;return}
  if(time-prev>=1000/24){
   clock+=Math.min(80,time-prev);prev=time;
   x+=(tx-x)*.075;y+=(ty-y)*.075;
   render();
  }
  raf=requestAnimationFrame(animate)
 }
 function wake(){if(!raf&&!paused&&!motion.matches&&!document.hidden)raf=requestAnimationFrame(animate)}
 function scrollSky(){
  scroll=Math.min(1,scrollY/Math.max(1,innerHeight*.6));
  sky.style.setProperty('--wash',String(scroll*.93));
 }
 window.addEventListener('pointermove',e=>{if(!paused&&!motion.matches){tx=e.clientX/w;ty=e.clientY/h}},{passive:true});
 window.addEventListener('scroll',scrollSky,{passive:true});
 switcher.addEventListener('click',wake);
 motion.addEventListener('change',wake);document.addEventListener('visibilitychange',wake);
 new ResizeObserver(resize).observe(sky);
 scrollSky();resize();wake()
}
mountSky();
;(()=>{
const dialog=document.querySelector('#album-view'),cards=[...document.querySelectorAll('.proof')],filters=[...document.querySelectorAll('#filters button')];
let active=[],pointer=0;
function select(tab){
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b===tab)));
 const category=tab.textContent;
 cards.forEach((b,i)=>b.hidden=!(category==='全部'||category===b.dataset.cat||category==='精选'&&i<6));
 active=cards.filter(b=>!b.hidden);
 document.querySelector('#howmany').textContent=active.length+' / '+cards.length+' 张';
}
filters.forEach(b=>b.onclick=()=>select(b));select(filters[0]);
function show(i){
 pointer=(i+active.length)%active.length;
 const c=active[pointer],title=c.querySelector('b').textContent,note=c.querySelector('small').textContent;
 document.querySelector('#proof-title').textContent=title;
 document.querySelector('#proof-note').textContent=note;
 document.querySelector('#proof-count').textContent='荣誉相册　'+(pointer+1)+' / '+active.length;
 const img=document.querySelector('#large-proof');img.src=c.querySelector('img').src;img.alt=title+' · '+note;
 if(!dialog.open)dialog.showModal();
}
cards.forEach(c=>c.onclick=()=>show(active.indexOf(c)));
dialog.querySelector('.dialog-top button').onclick=()=>dialog.close();
document.querySelector('#back-proof').onclick=()=>show(pointer-1);
document.querySelector('#next-proof').onclick=()=>show(pointer+1);
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(pointer-1);if(e.key==='ArrowRight')show(pointer+1)});
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
let x,y,dragged=false;
const inspect=document.getElementById('inspect-proof');
inspect.onclick=e=>{
 if(dragged&&e.detail){dragged=false;return}
 const item=active[pointer], pic=inspect.querySelector('img');
 figures.certificate={title:item.querySelector('b').textContent,source:item.querySelector('small').textContent,alt:pic.alt,src:pic.src};
 showFigure('certificate',2);
};
inspect.ontouchstart=e=>{if(e.touches.length>1){x=null;return}dragged=false;x=e.touches[0].clientX;y=e.touches[0].clientY};
inspect.ontouchend=e=>{if(x===null||e.touches.length)return;const t=e.changedTouches[0],dx=t.clientX-x;if(Math.abs(dx)>48&&Math.abs(t.clientY-y)<Math.abs(dx)*0.7){if(e.cancelable)e.preventDefault();dragged=true;show(pointer+(dx<0?1:-1))}};
// Handle the next tap even when a swipe suppresses the compatibility click.
dialog.querySelectorAll('button').forEach(button=>{
 let tap;
 button.addEventListener('touchstart',e=>{tap=e.touches.length===1?e.touches[0]:null},{passive:true});
 button.addEventListener('touchcancel',()=>{tap=null});
 button.addEventListener('touchend',e=>{
  const end=e.changedTouches[0],start=tap;tap=null;
  if(!start||e.touches.length||!e.cancelable||Math.hypot(end.clientX-start.clientX,end.clientY-start.clientY)>12)return;
  e.preventDefault();button.click();
 },{passive:false});
});
window.addEventListener('hashchange',()=>dialog.close());
})();
