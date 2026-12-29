'use strict';
const navLinks=[...document.querySelectorAll('.nav nav a')];
const navSections=navLinks.map(a=>({a,section:document.getElementById(a.hash.slice(1))})).filter(x=>x.section);
const masthead=document.querySelector('.masthead');
let scheduled=false;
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
