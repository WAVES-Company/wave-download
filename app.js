'use strict';
const q = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];
const titles = ['Set and achieve your goals','Choose your goal type','Plan your daily schedule','Quick task creation','Your personalized profile','Secure connected devices','Integrate with wave API','Localized in your language'];
const features = [
  ['Set a goal', 'Pick a target and a date. Break a reading goal into chapters or track each deposit toward a trip.'],
  ['Plan your week', 'Give a task a time and a priority. Link it to a goal so you know what to work on today.'],
  ['See your progress', 'Check your statistics to see how your daily work adds up over time.'],
  ['Make it yours', 'Choose your language, review connected devices and find help from your profile.']
];
const tabs = all('.tabs button');
function feature(i) {
  tabs.forEach((btn,n) => btn.setAttribute('aria-pressed',String(n===i)));
  q('.feature-copy h3').textContent=features[i][0];
  q('.feature-copy p').textContent=features[i][1];
  q('#feature-image').src=q('img',tabs[i]).src;
}
tabs.forEach((btn,i)=>btn.onclick=()=>feature(i));
feature(0);

for (const row of all('[data-platform]')) {
  const platform = row.dataset.platform;
  const url = window.wave.builds[platform];
  if (url && platform === 'linux') q('#linux-help').hidden=false;
  const webFallback = !url && platform === 'windows';
  if (!url && !webFallback) {
    const label = document.createElement('small');
    label.textContent = 'Coming soon';
    row.append(label);
    continue;
  }
  const link = document.createElement('a');
  link.className = 'platform';
  link.dataset.platform = platform;
  link.href = webFallback ? 'https://wplan.org/' : url;
  if (!webFallback) link.download = '';
  link.append(...row.childNodes);
  const portable = platform === 'windows' && /[.]zip$/i.test(url);
  let caption = webFallback ? 'Web app' : portable ? 'Portable ZIP' :
    platform === 'windows' ? 'Installer' : platform === 'apk' && url.includes('/v1.1.1%284%29/') ? 'v1.1.1' : '';
  if (platform === 'linux') caption = 'tar.gz';
  if (window.wave.sizes?.[platform]) caption = [caption,window.wave.sizes[platform]].filter(Boolean).join(' · ');
  if (caption) {
    const label = document.createElement('small');
    label.textContent = caption;
    link.append(label);
  }
  if (portable) q('#win-help p').textContent = 'Download the Windows ZIP, right-click it and choose Extract All. Open the extracted folder and run wave.exe. Keep the data folder and DLL files next to it.';
  if (platform === 'windows' && !webFallback && !portable) q('#win-help p').textContent = 'Download the Windows installer, run Wave-Setup.exe and follow the setup instructions.';
  link.insertAdjacentHTML('beforeend', '<svg><use href="#' + (webFallback ? 'external' : 'download') + '"/></svg>');
  row.replaceWith(link);
}
function nav(){
  for (const link of all('nav a')) {
    if(link.hash===(location.hash||'#overview')) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
addEventListener('hashchange',nav);
nav();
const trackSection=()=>{
  const atEnd = window.scrollY+innerHeight>=document.documentElement.scrollHeight-6;
  const section=atEnd || q('#faq').getBoundingClientRect().top<innerHeight*.36 ? '#faq' :
    q('#downloads').getBoundingClientRect().top < innerHeight*.32 ? '#downloads' : '#overview';
  for (const a of all('nav a')) {
    if(a.hash===section)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
};
addEventListener('scroll',trackSection,{passive:true});
q('#share').onclick=async()=>{
  const url=location.protocol==='file:'||location.protocol==='about:'?'https://wplan.org/':location.href.split('#')[0];
  if(navigator.share){
    try{await navigator.share({title:document.title,url});return}
    catch(e){if(e.name==='AbortError')return}
  }
  const dialog=q('#sharing');
  const input=q('input',dialog);
  input.value=url;
  const copy=q('.primary',dialog);
  copy.textContent='Copy link';
  dialog.showModal();
  copy.onclick=async()=>{
    input.select();
    try{await navigator.clipboard.writeText(url);copy.textContent='Copied'}
    catch{copy.textContent='Copy the selected link'}
  };
};
const viewer=q('#viewer'), rail=q('.shots'), shots=window.wave.shots;
let current=0;
function display(n){
  current=(n+shots.length)%shots.length;
  q('img',viewer).src=shots[current];
  q('img',viewer).alt=titles[current] || 'wave screenshot '+(current+1);
  q('output',viewer).textContent=(current+1)+' / '+shots.length;
}
if(shots.length){
  q('#screens').hidden=false;
  q('#screens .arrows').hidden=shots.length<=1;
  for(const [i,src] of shots.entries()){
    const button=document.createElement('button'),image=new Image();
    image.alt=titles[i] || 'wave screenshot '+(i+1); image.decoding='async'; if(i>=4)image.loading='lazy'; image.src=src;
    image.width=1368; image.height=1824;
    button.append(image);
    button.onclick=()=>{display(i);viewer.showModal()};
    rail.append(button);
  }
  for(const [selector,step] of [['.prev',-1],['.next',1]]){
    q(selector,viewer).onclick=()=>display(current+step);
    q('#screens '+selector).onclick=()=>{
      const max=rail.scrollWidth-rail.clientWidth;
      const width=rail.children[1]?.offsetLeft-rail.children[0].offsetLeft || rail.clientWidth;
      let x=rail.scrollLeft+step*width;
      if(step===1&&rail.scrollLeft>=max-2)x=0;
      if(step===-1&&rail.scrollLeft<2)x=max;
      rail.scrollTo({left:x,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    };
  }
  viewer.onkeydown=e=>{
    if(e.key==='ArrowLeft') display(current-1);
    if(e.key==='ArrowRight') display(current+1);
  };
  let start;
  viewer.ontouchstart=e=>start=e.touches[0].clientX;
  viewer.ontouchend=e=>{
    const d=e.changedTouches[0].clientX-start;
    if(Math.abs(d)>50)display(current-Math.sign(d));
  };
  q('.close',viewer).onclick=()=>viewer.close();
}
for(const dialog of all('dialog')) dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
};
for(const [key,meta] of Object.entries(window.wave.parts||{})){
 const link=document.querySelector('a[data-platform="'+key+'"]');
 const status=link.querySelector('small'), initial=status.textContent;
 link.removeAttribute('download');link.href='#downloads';
 status.setAttribute('aria-live','polite');
 link.onclick=async event=>{
  event.preventDefault();
  if(link.hasAttribute('aria-busy'))return;
  link.setAttribute('aria-busy','true');
  const bytes=new Uint8Array(meta.size);
  let offset=0;
  try{
   status.textContent='Preparing…';
   for(const part of meta.paths){
    const response=await fetch(part);
    if(!response.ok)throw Error();
    const block=new Uint8Array(await response.arrayBuffer());
    bytes.set(block,offset);offset+=block.length;
    status.textContent=Math.round(offset/meta.size*100)+'%';
   }
   const digest=await crypto.subtle.digest('SHA-256',bytes);
   if(offset!==meta.size||Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')!==meta.sha)throw Error();
   const anchor=document.createElement('a');
   anchor.download=meta.name;
   anchor.href=URL.createObjectURL(new Blob([bytes],{type:key==='apk'?'application/vnd.android.package-archive':'application/zip'}));
   document.body.append(anchor);anchor.click();anchor.remove();
   setTimeout(()=>URL.revokeObjectURL(anchor.href),60000);
   status.textContent=initial;
  }catch{status.textContent=location.protocol==='file:'?'Open on HTTPS':'Retry download'}
  finally{link.removeAttribute('aria-busy')}
 };
}
