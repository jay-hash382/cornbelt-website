(() => {
  const header=document.getElementById('siteHeader'), video=document.getElementById('heroVideo');
  const hero=document.getElementById('home'), menu=document.getElementById('menuToggle');
  let visible=true;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPresent=()=>document.documentElement.classList.contains('presenting');
  function setMenu(open) {
    header.classList.toggle('menu-open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'關閉選單':'開啟選單');
  }
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  header.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
  function updateHeader() {
    const onFilm=getComputedStyle(hero).display!=='none' && hero.getBoundingClientRect().bottom>header.offsetHeight+30;
    header.classList.toggle('on-film',onFilm);
    const max=document.documentElement.scrollHeight-innerHeight;
    document.getElementById('readingProgress').style.width=max>0?Math.max(0,Math.min(100,scrollY/max*100))+'%':'0%';
  }
  function manageVideo() {
    if (visible && !reducedMotion && !document.hidden && getComputedStyle(hero).display!=='none') {
      video.play().catch(()=>{});
    } else video.pause();
  }
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;manageVideo();},{threshold:.15}).observe(hero);
  document.addEventListener('visibilitychange',manageVideo);
  window.addEventListener('scroll',updateHeader,{passive:true});
  window.addEventListener('resize',()=>{updateHeader();if(innerWidth>820)setMenu(false)});
  new MutationObserver(()=>{if(isPresent())setMenu(false);updateHeader();manageVideo()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  document.getElementById('presentControls').addEventListener('click',()=>requestAnimationFrame(updateHeader));
  // Presentation mode switches chapters without scrolling, so watch those class changes too.
  new MutationObserver(()=>{updateHeader();manageVideo()}).observe(hero,{attributes:true,attributeFilter:['class']});
  updateHeader();manageVideo();
})();
