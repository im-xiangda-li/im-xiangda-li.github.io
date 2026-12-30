'use strict';
const navLinks=[...document.querySelectorAll('.nav nav a')];
const navSections=navLinks.map(a=>({a,section:document.getElementById(a.hash.slice(1))})).filter(x=>x.section);
const masthead=document.querySelector('.masthead');
let scheduled=false;
// Measure the actual sticky masthead, including font loading and zoom.
// Anchor jumps reserve its real height rather than a guessed breakpoint value.
function measureMasthead(){
  if(!masthead)return;
  const height=Math.ceil(masthead.getBoundingClientRect().height);
  document.documentElement.style.setProperty('--header-offset', (height+16)+'px');
  queueSync();
}
if('ResizeObserver' in window && masthead){
  const headerObserver=new ResizeObserver(measureMasthead);
  headerObserver.observe(masthead);
}
window.addEventListener('resize',measureMasthead,{passive:true});
window.addEventListener('load',measureMasthead);
measureMasthead();
function syncActive(){
  scheduled=false;
  const topPadding=Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0;
  const offset=Math.max(masthead?.getBoundingClientRect().height||0,topPadding)+16;
  let active=null;
  for(const item of navSections){if(item.section.getBoundingClientRect().top<=offset) active=item.a;}
  if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-3) active=navSections.at(-1)?.a||null;
  for(const {a} of navSections){if(a===active){if(a.getAttribute('aria-current')!=='location')a.setAttribute('aria-current','location');}else if(a.hasAttribute('aria-current'))a.removeAttribute('aria-current');}
}
function queueSync(){if(!scheduled){scheduled=true;requestAnimationFrame(syncActive);}}
window.addEventListener('hashchange',queueSync);
window.addEventListener('scroll',queueSync,{passive:true});
window.addEventListener('resize',queueSync,{passive:true});
window.addEventListener('load',queueSync);
syncActive();

// V9: directional navigation, artwork-to-detail continuity and tactile motion.
// Native anchors remain the fallback; no dependency or scroll hijacking.
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
const navigationRoot=document.documentElement;
let activeNavigation=null;
function jumpTo(target,hash){
  if(location.hash!==hash)history.pushState(null,'',hash);
  if(!target.hasAttribute('tabindex'))target.tabIndex=-1;
  target.focus({preventScroll:true});
  target.scrollIntoView({behavior:'auto',block:'start'});
  syncActive();
}
function cancelNavigation(){
  activeNavigation?.cancel();activeNavigation=null;
  delete document.documentElement.dataset.motionDirection;
}
for(const link of document.querySelectorAll('.nav nav a,.monogram,.hero-actions a[href^="#"],.footer-links a[href="#top"]')){
  link.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const target=document.getElementById(link.hash.slice(1));
    if(!target)return;
    event.preventDefault();
    cancelNavigation();
    const back=target.getBoundingClientRect().top<0;
    jumpTo(target,link.hash);
    if(motionPreference.matches||typeof target.animate!=='function')return;
    const root=navigationRoot;
    root.dataset.motionDirection=back?'back':'forward';
    // Animate real content rather than a viewport snapshot: fast subsequent
    // taps remain available during the transition on this single-page site.
    const animation=target.animate([
      {opacity:.86,transform:back?'translateX(-12px)':'translateX(12px)'},
      {opacity:1,transform:'none'}
    ],{duration:280,easing:'cubic-bezier(.16,1,.3,1)'});
    activeNavigation=animation;
    animation.finished.catch(()=>{}).finally(()=>{
      if(activeNavigation===animation){activeNavigation=null;delete root.dataset.motionDirection;}
    });
  });
}
// Direct navigation already has its own short content transition. Avoid a
// second, long smooth-scroll animation when the browser restores history.
navigationRoot.classList.add('js-navigation');
window.addEventListener('popstate',()=>{cancelNavigation();queueSync();});
window.addEventListener('pageshow',measureMasthead);

// Keep the real artwork, links, and text in the document; the detail sheet
// progressively enhances each existing project rather than creating fake routes.
const dialog=document.createElement('dialog');
dialog.className='motion-sheet';
dialog.setAttribute('aria-labelledby','project-sheet-title');
const panel=document.createElement('div');
panel.className='motion-sheet-panel';
const closeButton=document.createElement('button');
closeButton.type='button';closeButton.className='motion-sheet-close';
closeButton.textContent='Close';
const sheetBody=document.createElement('div');
sheetBody.className='motion-sheet-body';
panel.append(closeButton,sheetBody);dialog.append(panel);document.body.append(dialog);
let sourceTrigger=null,sourceImage=null,sheetImage=null,closing=false;
let sheetAnimations=[];
function stopSheetAnimations(){
  for(const animation of sheetAnimations)animation.cancel();
  sheetAnimations=[];
  dialog.querySelector('.motion-ghost')?.remove();
  if(sheetImage)sheetImage.style.visibility='';
  if(sourceImage)sourceImage.style.visibility='';
}
function play(element,keyframes,options){
  const animation=element.animate(keyframes,options);
  sheetAnimations.push(animation);
  return animation.finished.catch(()=>{});
}
const ease='cubic-bezier(.16,1,.3,1)';
function moveArtwork(from,to,duration){
  const start=from.getBoundingClientRect(),end=to.getBoundingClientRect();
  if(!start.width||!end.width||start.bottom<=0||start.top>=innerHeight||end.bottom<=0||end.top>=innerHeight)return Promise.resolve();
  const ghost=document.createElement('img');
  ghost.alt='';ghost.setAttribute('aria-hidden','true');ghost.className='motion-ghost';
  ghost.src=from.currentSrc||from.src;
  Object.assign(ghost.style,{left:end.left+'px',top:end.top+'px',width:end.width+'px',height:end.height+'px'});
  dialog.append(ghost);
  sheetImage.style.visibility='hidden';sourceImage.style.visibility='hidden';
  return play(ghost,[
    {transform:`translate(${start.left-end.left}px,${start.top-end.top}px) scale(${start.width/end.width},${start.height/end.height})`},
    {transform:'translate(0,0) scale(1)'}
  ],{duration,easing:ease,fill:'both'}).finally(()=>{
    if(ghost.isConnected){ghost.remove();if(sheetImage)sheetImage.style.visibility='';if(sourceImage)sourceImage.style.visibility='';}
  });
}
function openProject(trigger,article,recordHistory=true){
  if(dialog.open||closing)return;
  cancelNavigation();
  // The project sheet is one navigable step, even on the first page visit.
  if(recordHistory)history.pushState({portfolioProject:article.id},'',location.href);
  sourceTrigger=trigger;sourceImage=trigger.querySelector('img');
  for(const a of trigger.closest('figure').getAnimations?.()||[])a.cancel();
  const copy=article.querySelector('.case-copy,.models-copy').cloneNode(true);
  copy.className='motion-sheet-copy';
  for(const button of copy.querySelectorAll('.copy-command'))resetCopyFeedback(button);
  const heading=copy.querySelector('h3');
  heading.id='project-sheet-title';
  const art=document.createElement('figure');art.className='motion-sheet-art';
  sheetImage=sourceImage.cloneNode(true);
  sheetImage.removeAttribute('loading');sheetImage.setAttribute('sizes','(max-width: 640px) 90vw, 620px');
  art.append(sheetImage);
  sheetBody.replaceChildren(art,copy);
  dialog.showModal();
  document.documentElement.classList.add('motion-sheet-open');
  panel.scrollTop=0;closeButton.focus({preventScroll:true});
  if(motionPreference.matches||!panel.animate)return;
  // Start and destination are measured in their settled layout; the ghost is
  // outside the scrollable sheet, so it can travel without clipping.
  moveArtwork(sourceImage,sheetImage,420);
  const mobile=matchMedia('(max-width: 640px)').matches;
  play(panel,[{transform:mobile?'translateY(100%)':'translateY(24px) scale(.97)'},{transform:'none'}],{duration:360,easing:ease});
  play(copy,[{opacity:0},{opacity:1}],{duration:210,delay:55,easing:ease,fill:'both'});
}
function finishClose(){
  stopSheetAnimations();
  dialog.classList.remove('is-closing');dialog.close();
  document.documentElement.classList.remove('motion-sheet-open');
  sheetBody.replaceChildren();
  sourceTrigger?.focus({preventScroll:true});
  sourceTrigger=null;sourceImage=null;sheetImage=null;closing=false;
}
function closeAndReturn(){
  const ownHistory=history.state?.portfolioProject===sourceTrigger?.closest('article')?.id;
  if(ownHistory)history.back();
  else finishClose();
}
async function requestClose(){
  if(!dialog.open||closing)return;
  closing=true;stopSheetAnimations();
  if(motionPreference.matches||!panel.animate){closeAndReturn();return;}
  dialog.classList.add('is-closing');
  const travel=sourceImage&&sheetImage?moveArtwork(sheetImage,sourceImage,270):Promise.resolve();
  const mobile=matchMedia('(max-width: 640px)').matches;
  const fade=play(panel,[{opacity:1,transform:'none'},{opacity:1,transform:mobile?'translateY(70%)':'translateY(18px) scale(.98)',offset:.85},{opacity:0,transform:mobile?'translateY(100%)':'translateY(24px) scale(.97)'}],{duration:270,easing:'cubic-bezier(.2,.8,.25,1)',fill:'both'});
  await Promise.all([fade,travel]);
  if(closing)closeAndReturn();
}
// Back dismisses the sheet without leaving the site; Forward reopens it.
// Native history owns the surrounding page's restored scroll position.
function restoreProject(state){
  const opener=dialog.open?sourceTrigger:null;
  if(dialog.open)finishClose();
  if(!state?.portfolioProject){
    // On hash entries the browser may focus the anchor after popstate.
    // Return keyboard focus to the opener after that native restoration.
    if(opener){
      const restoredUrl=location.href;
      requestAnimationFrame(()=>{
        if(!dialog.open&&location.href===restoredUrl&&
           (document.activeElement===document.body||document.activeElement===document.getElementById(location.hash.slice(1)))){
          opener.focus({preventScroll:true});
        }
      });
    }
    return;
  }
  const article=document.getElementById(state.portfolioProject);
  const trigger=article?.querySelector('.motion-project-trigger');
  if(trigger)openProject(trigger,article,false);
}
window.addEventListener('popstate',event=>restoreProject(event.state));
closeButton.addEventListener('click',requestClose);
dialog.addEventListener('cancel',event=>{event.preventDefault();requestClose();});
dialog.addEventListener('click',event=>{if(event.target===dialog)requestClose();});
if(typeof dialog.showModal==='function'){
  for(const article of document.querySelectorAll('#work article.case,#work article.model-section')){
    const border=article.querySelector('.case-art .art-border');
    const heading=article.querySelector('.case-copy h3,.models-copy h3');
    if(!border||!heading)continue;
    const trigger=document.createElement('button');
    trigger.type='button';trigger.className='art-border motion-project-trigger';
    trigger.setAttribute('aria-label','Explore '+heading.textContent.trim());
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.append(...border.childNodes);
    const hint=document.createElement('span');hint.className='motion-project-hint';hint.textContent='Explore';const glyph=document.createElementNS('http://www.w3.org/2000/svg','svg');glyph.setAttribute('width','16');glyph.setAttribute('height','16');glyph.setAttribute('viewBox','0 0 24 24');glyph.setAttribute('fill','none');glyph.setAttribute('aria-hidden','true');const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','M7 17 17 7M8 7h9v9');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.6');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');glyph.append(path);hint.append(glyph);hint.setAttribute('aria-hidden','true');trigger.append(hint);
    border.replaceWith(trigger);
    trigger.addEventListener('click',()=>openProject(trigger,article));
  }
}
motionPreference.addEventListener?.('change',()=>{
  if(!motionPreference.matches)return;
  cancelNavigation();
  if(closing)closeAndReturn();else stopSheetAnimations();
});

// Reveal artwork once, never conceal content if JS or motion is unavailable.
if('IntersectionObserver' in window && !motionPreference.matches){
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      reveal.unobserve(entry.target);
      if(motionPreference.matches||activeNavigation||dialog.open)continue;
      entry.target.animate([{opacity:.82,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:380,easing:ease});
    }
  },{threshold:.18});
  for(const art of document.querySelectorAll('.case-art,.writing-art,.about-art')){
    if(art.getBoundingClientRect().top>innerHeight)reveal.observe(art);
  }
}

// Copy controls: each instance owns its feedback, including a freshly cloned
// project sheet. A single pending clipboard request is allowed per control.
const copyTimers=new WeakMap();
function resetCopyFeedback(button){
  clearTimeout(copyTimers.get(button));copyTimers.delete(button);
  const status=button.closest('.quickstart').querySelector('.copy-status');
  button.dataset.copyState='idle';
  button.removeAttribute('aria-disabled');
  button.querySelector('.copy-label').textContent='Copy';
  button.setAttribute('aria-label','Copy '+button.dataset.copyName);
  status.classList.add('sr-only');status.textContent='';
}
function copyFeedback(button,state,label,message=''){
  const status=button.closest('.quickstart').querySelector('.copy-status');
  button.dataset.copyState=state;
  button.querySelector('.copy-label').textContent=label;
  button.setAttribute('aria-label',label+' '+button.dataset.copyName);
  status.classList.toggle('sr-only',state!=='error');status.textContent=message;
}
if(navigator.clipboard?.writeText){
  for(const button of document.querySelectorAll('.copy-command')){
    resetCopyFeedback(button);button.hidden=false;
  }
  document.addEventListener('click',async event=>{
    const button=event.target.closest('.copy-command');
    if(!button||button.dataset.copyState==='pending')return;
    resetCopyFeedback(button);
    const code=button.closest('.quickstart').querySelector('code').textContent;
    button.setAttribute('aria-disabled','true');
    copyFeedback(button,'pending','Copying…');
    try{
      await navigator.clipboard.writeText(code);
      if(!button.isConnected)return;
      copyFeedback(button,'success','Copied','Commands copied to clipboard.');
      copyTimers.set(button,setTimeout(()=>resetCopyFeedback(button),2500));
    }catch{
      if(!button.isConnected)return;
      copyFeedback(button,'error','Retry','Copy unavailable. Select the commands above and copy them manually.');
    }finally{
      button.removeAttribute('aria-disabled');
    }
  });
}

// Restore a project sheet only when reloading its own history entry.
if(history.state?.portfolioProject)restoreProject(history.state);
