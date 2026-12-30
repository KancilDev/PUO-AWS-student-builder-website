(() => {
  const route = document.querySelector('#path .route');
  const cards = [...route.children];
  const controls = document.createElement('div');
  controls.className = 'track-controls';
  controls.innerHTML = '<button type="button">←</button><span aria-live="polite"></span><button type="button">→</button>';
  route.after(controls);
  const [prev,next] = controls.querySelectorAll('button');
  const status = controls.querySelector('span');
  let current = 0;
  function select(index) {
    current = (index + cards.length) % cards.length;
    cards.forEach((card,i)=>{
      const offset = (i-current+cards.length)%cards.length;
      card.dataset.slot = ['center','right','left'][offset];
      card.dataset.number = "0"+(i+1);
      card.inert = offset !== 0;
    });
    status.textContent = (current+1)+' / '+cards.length+' · '+cards[current].querySelector('a').textContent.replace('↗','').trim();
  }
  function language(){
    const ms=document.documentElement.lang==='ms';
    prev.setAttribute('aria-label',ms?'Laluan sebelumnya':'Previous track');
    next.setAttribute('aria-label',ms?'Laluan seterusnya':'Next track');
    document.querySelector('.chapter-index').setAttribute('aria-label',ms?'Bab':'Chapters');
    select(current);
  }
  language();
  document.addEventListener('chapter-language',language);
  prev.onclick=()=>select(current-1);
  next.onclick=()=>select(current+1);
  controls.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      select(current+(e.key==='ArrowLeft'?-1:1));
    }
  };
  let start;
  route.onpointerdown=e=>{start=[e.clientX,e.clientY]};
  route.onpointercancel=()=>{start=null};
  route.onpointerup=e=>{
    if(!start)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    start=null;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)){
      select(current-Math.sign(dx));
    }else if(e.target===route){
      const r=route.getBoundingClientRect();
      if(Math.abs(e.clientX-r.left-r.width/2)>cards[current].offsetWidth/2)
        select(current+(e.clientX<r.left+r.width/2?-1:1));
    }
  };
  route.classList.add('deck');

  const services=document.getElementById('services');
  const hub=document.createElement('div');
  hub.className='cloud-hub';
  hub.setAttribute('aria-hidden','true');
  hub.innerHTML='<svg viewBox="0 0 80 60" fill="none" stroke="currentColor" stroke-width="3"><path d="M22 48a13 13 0 0 1-2-26 19 19 0 0 1 37 2 12 12 0 0 1 0 24Z"/><path d="M32 36l6 5 10-12"/></svg>';
  services.append(hub);
  services.classList.add('orbit');

  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const el=entry.target;
      observer.unobserve(el);
      if(motion.matches || !document.body.classList.contains('running'))continue;
      if(el.matches('h2')){
        el.animate([{clipPath:'inset(0 100% 0 0)',letterSpacing:'.018em'},
                    {clipPath:'inset(-10% -5% -10% -5%)',letterSpacing:getComputedStyle(el).letterSpacing}],
                   {duration:820,easing:'cubic-bezier(.2,.7,.2,1)'});
      }else{
        const value=Number(el.textContent);
        if(!Number.isFinite(value)||value<1)continue;
        const start=performance.now();
        function count(now){
          const p=Math.min(1,Math.max(0,(now-start)/950));
          if(p===1 || motion.matches || !document.body.classList.contains('running')){
            el.textContent=value;
            return;
          }
          el.textContent=Math.floor(value*(1-(1-p)**2));
          requestAnimationFrame(count);
        }
        requestAnimationFrame(count);
      }
    }
  },{threshold:.4});
  document.querySelectorAll('#mc-team,#mc-stars,.sky-scene h2,.about-copy h2,.study-content > h2,#collaborate h2').forEach(el=>observer.observe(el));
})();
