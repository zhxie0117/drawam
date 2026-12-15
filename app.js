'use strict';
const $=id=>document.getElementById(id),range=n=>Array.from({length:n},(_,i)=>i);
let bench=0,example=7,interval=2;
const video=$('player');
const attr=n=>String(n).padStart(2,'0'),cap=(n,yes)=>n.setAttribute('aria-pressed',yes);
function buttons(id,labels,selected,fn){$(id).replaceChildren(...labels.map((s,i)=>{let b=document.createElement('button');b.innerHTML=s;cap(b,selected===i);b.onclick=()=>{for(const e of $(id).children)cap(e,e===b);fn(i)};return b}))}
const ch=[0, 22.809, 55.354, 86.692];
let cachedFilm,seekId=0
async function gotoChapter(i){
 const stamp=++seekId,point=ch[i];
 video.scrollIntoView({block:'center'});
 const ready=()=>video.readyState?Promise.resolve():new Promise(resolve=>video.addEventListener('loadedmetadata',resolve,{once:true}));
 if(point>0){
  await ready()
  if(stamp!==seekId)return
  const canSeek=video.seekable.length&&video.seekable.end(video.seekable.length-1)>=point;
  if(!canSeek && /^https?:/.test(video.src)){
   video.pause();
   try{
    cachedFilm??=fetch(video.src).then(response=>{if(!response.ok)throw Error('Video unavailable');return response.blob()}).then(blob=>URL.createObjectURL(blob));
    const url=await cachedFilm
    if(stamp!==seekId)return
    video.src=url;await ready()
   }catch{cachedFilm=undefined}
  }
 }
 if(stamp===seekId){
  video.currentTime=point
  video.play().catch(()=>{})
 }
}

function videoNav(){
 const titles=['Motivation','UniLAM','Action alignment','Results'];
 buttons('chapters',titles.map((v,i)=>'<small>'+attr(Math.floor(ch[i]/60))+':'+attr(Math.floor(ch[i]%60))+'</small>'+v),0,gotoChapter);
 highlight()
}
function highlight(){for(let i=0;i<4;i++){let on=video.currentTime>=ch[i]&&video.currentTime<(ch[i+1]||121),b=$('chapters').children[i];if(b){b.classList.toggle('active',on);cap(b,on)}}}
video.ontimeupdate=highlight;
video.controls=false;
video.addEventListener('play',()=>{$('watch').hidden=true;video.controls=true});
video.addEventListener('ended',()=>{video.controls=false;$('watch').hidden=false;video.load();highlight()});
$('watch').onclick=()=>{video.scrollIntoView({block:'center'});video.play().catch(()=>{video.controls=true;$('watch').hidden=true})}
const trace=(seed=0)=>'<div class="trace" aria-hidden="true">'+range(32).map(i=>'<i style="height:'+Math.round(15+77*Math.abs(Math.sin(i*.46+seed)*Math.cos(i*.11)))+'%;animation-delay:-'+(i*.14)+'s"></i>').join('')+'</div>';
const brick=(s,n)=>'<div class="brick '+s+'">'+range(n).map((i)=>'<i style="--delay:'+i*.14+'s"></i>').join('')+'</div>';
function wire(kind=0){
 const paths=kind===0?['M0 80 H120']:kind===1?['M0 80 C70 80,50 19,120 19','M0 80 C70 80,50 141,120 141']:['M0 19 C67 19,50 80,120 80','M0 141 C67 141,50 80,120 80'];
 return '<div class="path"><svg aria-hidden="true" viewBox="0 0 120 160" preserveAspectRatio="none">'+paths.map((d,i)=>'<g stroke="'+(kind===0?'#8365d5':i?'#368ae5':'#e85098')+'" fill="none" stroke-linecap="round"><path d="'+d+'" opacity=".4" stroke-width="2"/><path class="pulse" stroke-width="5" d="'+d+'" pathLength="100" stroke-dasharray="4 96"/></g>').join('')+'</svg></div>'
}
const part=(s,n,l)=>'<div class="part '+s+'"><div class="object">'+n+'</div><b>'+l+'</b></div>';
const twin=(x,y)=>'<div class="two"><div class="sem">'+brick('',5)+x+'</div><div class="geo">'+brick('',5)+y+'</div></div>';
const photo=(both=true)=>'<div class="frames">'+(both?'<figure><img alt="Current frame" src="s07.webp"><small>t</small></figure><figure><img alt="Future frame" src="s17.webp"><small>t + 4</small></figure>':'<figure><img alt="Current frame" src="s07.webp"><small>t</small></figure>')+'</div>'
const code=()=>'<div class="latent">'+trace()+'<strong>32-D</strong></div>'
function flow(){
 let a=part('obs',photo(),'Frame pair'),b=part('enc',twin('DINOv3','Depth Anything 3'),'Frozen encoders'),c=part('codeNode',code(),'Shared code'),d=part('dec',twin('Semantics','Geometry'),'Future features');
 let chunk=part('act','<div class="block">'+brick('bb',8)+brick('bb',8)+brick('bb',8)+brick('bb',8)+'</div>','32 action steps'),
 queries=part('queries','<div class="block">'+brick('vio',8)+brick('hot',8)+'</div>','16 queries'),
 policy=part('policyBox','<div class="module"><img src="mark.svg" alt="">DRAWAM</div>','Policy'),
 current=part('obs',photo(false),'Current frame'),
 loss=part('metric','<div class="latent cos">1 − cos θ</div>','Cosine loss'),
 task=part('prompt','<div class="state"><span>'+'Instruction'+'</span><span>'+'Robot state'+'</span></div>','Conditioning')
 const strips=[a+wire(1)+b+wire(2)+c+wire(1)+d,chunk+wire()+queries+wire()+loss+wire()+part('codeNode',code(),'Frozen target'),current+'<div class="plus">+</div>'+task+wire()+policy+wire()+chunk]
 ;['teacherFlow','alignFlow','inferFlow'].forEach((id,i)=>{$(id).innerHTML=strips[i]})
}
function decoder(){
 const ff=['Semantic','Geometric'];
 $('recon').innerHTML='<div class="slab">'+trace()+'<b>'+'Shared transition  z'+'</b></div>'+ff.map((s,i)=>'<div class="eq '+(i?'blue':'pink')+'"><b>'+s+' decoder'+'</b><div><span>f<sub>t</sub></span><strong>+</strong><span>z</span><strong>→</strong><span>f̂<sub>t+4</sub></span></div></div>').join('')
}
function tokens(){
 let list=range(8).map(i=>'<small>'+String(i+1).padStart(2,'0')+'</small>'+brick('bb',4)+'<div class="pins"><i></i><i></i></div>');
 buttons('intervals',list,interval,i=>{interval=i;detail()});detail()
}
function detail(){
 let n=interval*4;
 $('intervalnote').innerHTML='<span>'+'Actions '+(n+1)+'–'+(n+4)+'</span><span>'+'Frame '+n+' → '+(n+4)+'</span><span>'+'View 1'+' · Q'+(interval*2+1)+'</span><span>'+'View 2'+' · Q'+(interval*2+2)+'</span>'
}
function maps(){
 $('maps').innerHTML=['Current','Future (+4)','Optical flow','Sensitivity'].map((s,i)=>'<figure><img src="s'+i+example+'.webp" alt="'+s+'"><figcaption>'+s+'</figcaption></figure>').join('')
}
function chart(){
 const actionOnly=bench===3;
 const dataset=actionOnly?0:bench;
 let names=[['Camera','Robot state','Language','Lighting','Background','Noise','Layout','Overall'],['Spatial','Object','Goal','Long','Overall'],['Normal','Blue light','Purple light','Cloth A','Cloth B']][dataset];
 let [x,y]=[[[56.3,78.6,91.5,89.9,55.3,71.1,75.5,74.0],[67,83.5,95.4,96.9,71.5,90.9,80.6,83.7]],[[99.4,98.2,98.8,95.6,98],[98.8,99.6,97.8,98.6,98.7]],[[85,45,32.5,32.5,37.5],[92.5,82.5,70,75,77.5]]][dataset];
 if(actionOnly){x=[50.9,75.7,66.7,97.4,65.4,67.3,79.3,71.8];y=[65.0,79.9,77.1,98.7,74.2,83.4,80.6,79.8]}
 $('legend').innerHTML='<b>Success (%)</b><b>'+(actionOnly?'Fast-WAM':'Fast-WAM-Joint')+'</b><b>'+(actionOnly?'DRAWAM-uncond':'DRAWAM')+'</b><b>Δ (pp)</b>';
 $('bars').innerHTML=names.map((s,i)=>{let d=y[i]-x[i];return '<div class="bar '+(i===names.length-1&&bench!==2?'total':'')+'"><span>'+s+'</span><div class="length"><i style="width:'+x[i]+'%"></i><i style="width:'+y[i]+'%"></i></div><span>'+x[i].toFixed(1)+'</span><span>'+y[i].toFixed(1)+'</span><b class="'+(d<0?'decline':'gain')+'">'+(d>0?'+':'')+d.toFixed(1)+'</b></div>'}).join('');
 $('caveat').textContent=['10,030 episodes per evaluation seed, averaged over two evaluation seeds for each fixed policy. Overall is the mean of the seven category scores.','Four suites of ten tasks, with 50 rollouts per task.','Two UR5 tasks with 20 rollouts per task and condition. Both policies train on the normal setup.','LIBERO-Plus with action-only inference. DRAWAM-uncond improves on Fast-WAM by 8.0 percentage points.'][bench]
}
function render(){
 videoNav();flow();decoder();tokens()
 buttons('pick',range(10).map(i=>'<img src="s0'+i+'.webp" alt="'+'Sample '+(i+1)+'">'),example,i=>{example=i;maps()});maps();
 buttons('bench',['LIBERO-Plus','LIBERO','Real robot','LIBERO-Plus · Action only'],bench,i=>{bench=i;chart()});chart();
 $('abl').innerHTML=['LIBERO-Plus · Target','Static DINOv3','Static DA3','DINO-LAM','DA3-LAM','Optical flow','Dual targets','UniLAM'].map((s,i)=>'<div>'+s+'<b>'+['Success','79.7%','77.9%','80.8%','79.5%','79.4%','76.4%','83.7%'][i]+'</b></div>').join('')
}
function progress(){$('progress').style.width=100*window.scrollY/(document.documentElement.scrollHeight-window.innerHeight)+'%';for(let a of document.querySelectorAll('.navlinks a')){let r=$(a.hash.slice(1)).getBoundingClientRect();a.classList.toggle('active',r.top<innerHeight*.45&&r.bottom>innerHeight*.45)}}
addEventListener('scroll',progress,{passive:true});render();progress()

let copyTimer;
$('copybib').onclick=async()=>{
 const citation=$('bibtext'), value=citation.textContent+'\n';
 let success=false;
 try {
  await navigator.clipboard.writeText(value);
  success=true;
 } catch {
  const selection=window.getSelection(),range=document.createRange();
  range.selectNodeContents(citation);
  selection.removeAllRanges();
  selection.addRange(range);
  try{success=document.execCommand('copy')}catch{}
  if(success)selection.removeAllRanges();
 }
 $('copylabel').textContent=success?'Copied!':'Select & copy';
 clearTimeout(copyTimer);
 copyTimer=setTimeout(()=>{$('copylabel').textContent='Copy BibTeX'},2600);
};
