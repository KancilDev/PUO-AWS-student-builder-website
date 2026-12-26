(() => {
  const moving=()=>document.body.classList.contains("running");
  let burst;
  document.addEventListener("click",event=>{
    const link=event.target.closest('a[href^="#"]');
    if(!moving() || !link?.hash || event.ctrlKey || event.metaKey || event.shiftKey ||
       event.altKey || !document.getElementById(link.hash.slice(1)))return;
    burst?.remove();
    const sky=burst=document.createElement("canvas");
    sky.className="jump-sky";
    sky.setAttribute("aria-hidden","true");
    const w=sky.width=innerWidth,h=sky.height=innerHeight;
    const ctx=sky.getContext("2d");
    if(!ctx)return;
    document.body.append(sky);
    ctx.translate(w/2,h/2);
    const stars=Array.from({length:140},(_,i)=>{
      const angle=Math.random()*Math.PI*2;
      const radius=Math.random()*.68*Math.hypot(w,h);
      return [radius*Math.cos(angle),radius*Math.sin(angle),["#ffd083","#77eee5","#fff"][i%3]];
    });
    const start=performance.now();
    function draw(now){
      const t=Math.max(0,(now-start)/560);
      if(!moving() || t>=1 || !sky.isConnected)return sky.remove();
      ctx.clearRect(-w/2,-h/2,w,h);
      ctx.globalAlpha=.7*Math.sin(Math.PI*t);
      const scale=.14+2*t*t;
      for(const [x,y,color] of stars){
        ctx.strokeStyle=color;
        ctx.beginPath();
        ctx.moveTo(x*scale,y*scale);
        ctx.lineTo(x*(scale+.32*t),y*(scale+.32*t));
        ctx.stroke();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  });
  document.querySelectorAll(".card,.honor,.team-card").forEach(card=>{
    const shine=document.createElement("span");
    shine.className="prism";
    shine.setAttribute("aria-hidden","true");
    card.append(shine);
    card.addEventListener("pointermove",e=>{
      if(!moving() || e.pointerType==="touch")return;
      const r=card.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      card.style.setProperty("--tilt",(0.5-y)+" "+(x-0.5)+" 0 "+Math.hypot(x-.5,y-.5)*7+"deg");
      shine.style.setProperty("--spot",x*100+"% "+y*100+"%");
    });
    card.addEventListener("pointerleave",()=>card.style.removeProperty("--tilt"));
  });
})();
