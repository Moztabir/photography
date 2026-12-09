'use strict';
const photos=window.PORTFOLIO_PHOTOS, $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const categories=['All','Portraits','Landscapes','Nature','Travel','Creative'];
let active='All', displayed=photos, viewing=[], current=0, opener=null;
const gallery=$('#gallery'), viewer=$('#viewer'), viewImg=$('#viewer-img');
function card(p,group,kind=''){
 const b=document.createElement('button');b.type='button';b.className='photo-card '+kind;b.style.setProperty('--ratio',`${p.width}/${p.height}`);b.setAttribute('aria-label',`View ${p.title}`);
 const frame=document.createElement('span');frame.className='frame';const im=document.createElement('img');im.src=p.src;im.alt=p.alt;im.width=p.width;im.height=p.height;im.loading='lazy';im.decoding='async';im.draggable=false;frame.append(im);
 const label=document.createElement('span');label.className='card-label';const title=document.createElement('span');title.className='card-title';title.textContent=p.title;const cat=document.createElement('span');cat.className='card-cat';cat.textContent=p.category;label.append(title,cat);b.append(frame,label);b.addEventListener('click',()=>openViewer(p,group,b));return b;
}
function render(category){active=category;displayed=photos.filter(p=>category==='All'||p.category===category);gallery.replaceChildren();
 // Asymmetric editorial rows: wide landscape next to portrait where possible, otherwise groups of three.
 const tall=displayed.filter(p=>p.width<=p.height), wide=displayed.filter(p=>p.width>p.height);
 while(wide.length&&tall.length){gallery.append(card(wide.shift(),displayed,'wide'),card(tall.shift(),displayed));if(tall.length-wide.length>=3){for(let i=0;i<3;i++)gallery.append(card(tall.shift(),displayed));}}
 while(wide.length){const p=wide.shift();if(wide.length)gallery.append(card(p,displayed,'half'),card(wide.shift(),displayed,'half'));else gallery.append(card(p,displayed,'full'));}
 while(tall.length)gallery.append(card(tall.shift(),displayed));
 // Viewer follows visible order, including editorial pairings.
 const ordered=[...gallery.children].map(b=>displayed.find(p=>b.getAttribute('aria-label')===`View ${p.title}`));displayed.splice(0,displayed.length,...ordered);
 all('#filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)));$('#count').textContent=`${displayed.length} photograph${displayed.length===1?'':'s'}`;
}
for(const c of categories){let b=document.createElement('button');b.type='button';b.textContent=c;b.dataset.filter=c;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>render(c));$('#filters').append(b);}
const featured=['84168','84180','84156','84135','84136'].map(id=>photos.find(p=>p.id===id));featured.forEach(p=>$('#featured-grid').append(card(p,featured)));render('All');
all('[data-category]').forEach(a=>a.addEventListener('click',()=>render(a.dataset.category)));const menu=$('.menu');menu.addEventListener('click',()=>{let open=$('#nav').classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});all('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');menu.setAttribute('aria-expanded','false');}));
function openViewer(p,group,b){viewing=[...group];current=viewing.indexOf(p);opener=b;updateViewer();viewer.showModal();document.body.classList.add('viewing');$('#close').focus();}
function updateViewer(){const p=viewing[current];viewImg.src=p.src;viewImg.alt=p.alt;$('#viewer-title').textContent=p.title;$('#viewer-meta').textContent=`${p.category} · ${current+1} / ${viewing.length}`;}
function move(delta){current=(current+delta+viewing.length)%viewing.length;updateViewer();}
$('#close').addEventListener('click',()=>viewer.close());$('#prev').addEventListener('click',()=>move(-1));$('#next').addEventListener('click',()=>move(1));viewer.addEventListener('close',()=>{document.body.classList.remove('viewing');opener?.focus();});viewer.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}});let startX=null;viewImg.addEventListener('touchstart',e=>startX=e.changedTouches[0].clientX,{passive:true});viewImg.addEventListener('touchend',e=>{if(startX!==null){const d=e.changedTouches[0].clientX-startX;if(Math.abs(d)>50)move(d<0?1:-1);startX=null;}},{passive:true});
const heroIds=['84221','84206','84207','84155','84130','84147'];const hero=heroIds.map(id=>photos.find(p=>p.id===id));let heroIndex=0,layer=0,timer=null,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,request=0;const heroImages=all('.hero-photo');
function slide(delta){heroIndex=(heroIndex+delta+hero.length)%hero.length;const p=hero[heroIndex],nextLayer=1-layer,seq=++request;const im=heroImages[nextLayer];im.src=p.src;im.decode().then(()=>{if(seq!==request)return;heroImages[layer].classList.remove('current');im.classList.add('current');layer=nextLayer;$('#hero-caption').textContent=`${String(heroIndex+1).padStart(2,'0')} / ${p.title}`;}).catch(()=>{});}
function clock(){clearInterval(timer);timer=null;if(!paused&&!document.hidden&&!viewer.open)timer=setInterval(()=>slide(1),6500);$('#hero-play').textContent=paused?'▶':'Ⅱ';$('#hero-play').setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');}
$('#hero-play').addEventListener('click',()=>{paused=!paused;clock();});$('#hero-prev').addEventListener('click',()=>{slide(-1);clock();});$('#hero-next').addEventListener('click',()=>{slide(1);clock();});document.addEventListener('visibilitychange',clock);viewer.addEventListener('close',clock);new MutationObserver(clock).observe(viewer,{attributes:true,attributeFilter:['open']});clock();
let noticeTimer;document.addEventListener('contextmenu',e=>{if(e.target.closest('img,.frame,.hero-photos')){e.preventDefault();const n=$('#notice');n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,3000);}});document.addEventListener('dragstart',e=>{if(e.target.closest('img'))e.preventDefault();});$('#year').textContent=new Date().getFullYear();
