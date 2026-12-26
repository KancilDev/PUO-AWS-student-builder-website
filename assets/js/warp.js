(() => {
  const moving=()=>document.body.classList.contains("running");
  let burst;
  document.addEventListener("click",event=>{
    const link=event.target.closest('a[href^="#"]');
    if(!moving() || !link?.hash || event.ctrlKey || event.metaKey || event.shiftKey ||
       event.altKey || !document.getElementById(link.hash.slice(1)))return;
    jump();
  });
  function jump(duration=560,secret=false){
    burst?.remove();
    const sky=burst=document.createElement("canvas");
    sky.className="jump-sky";
    sky.setAttribute("aria-hidden","true");
    const w=sky.width=innerWidth,h=sky.height=innerHeight;
    const ctx=sky.getContext("2d");
    if(!ctx)return;
    document.body.append(sky);
    ctx.translate(w/2,h/2);
    const stars=Array.from({length:secret?480:140},(_,i)=>{
      const angle=Math.random()*Math.PI*2;
      const radius=Math.random()*.68*Math.hypot(w,h);
      return [radius*Math.cos(angle),radius*Math.sin(angle),["#ffd083","#77eee5","#fff"][i%3]];
    });
    const start=performance.now();
    function draw(now){
      const t=Math.max(0,(now-start)/duration);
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
  }
  function launch(secret=false){
    if(!moving())return;
    jump(secret?2500:1550,secret);
    const splash=document.createElement("div");
    splash.className="launch-screen";
    splash.innerHTML='<img alt="" src="assets/img/aws-tab.svg"><b>'+(secret?"HYPERSPACE UNLOCKED":"STUDENT BUILDERS · PUO")+'</b><button>Skip</button>';
    const close=()=>{
      splash.remove();burst?.remove();
      document.removeEventListener("keydown",close);
      window.removeEventListener("scroll",close);
      clearTimeout(timer);
    };
    const timer=setTimeout(close,secret?2500:1550);
    if(secret)splash.style.animationDuration="2.5s";
    splash.onclick=close;
    document.addEventListener("keydown",close);
    window.addEventListener("scroll",close);
    document.body.append(splash);
  }
  document.addEventListener("DOMContentLoaded",()=>{
    if(location.hash || scrollY || !moving())return;
    try{
      if(sessionStorage.getItem("puo-launch"))return;
      sessionStorage.setItem("puo-launch","1");
    }catch{}
    launch();
  });
  let taps=0,lastTap=0;
  document.querySelector(".cloud-lab")?.addEventListener("click",()=>{
    const now=performance.now();
    taps=now-lastTap<650?taps+1:1;lastTap=now;
    if(taps===3){taps=0;launch(true)}
  });
  const ship=document.createElement("div");
  ship.className="scout";ship.setAttribute("aria-hidden","true");
  ship.innerHTML='<svg viewBox="0 0 40 78"><path fill="#47e9ed" d="M16 25L20 0L24 25Z"/><path fill="#ffc065" d="M20 65L2 20L16 29L20 20L24 29L38 20Z"/><path fill="#724726" d="M20 65L20 20L24 29L38 20Z"/><path fill="#70f9ff" d="M20 49L16 32L20 29L24 32Z"/></svg>';
  document.body.append(ship);
  function fly(){
    const f=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
    ship.style.transform="translateY("+Math.max(0,f*(innerHeight-260))+"px) rotate("+Math.sin(f*31)*13+"deg)";
  }
  addEventListener("scroll",fly,{passive:true});addEventListener("resize",fly);fly();

  let last=0;
  function particle(x,y,meteor){
    const el=document.createElement("i");
    el.className=meteor?"meteor":"spark";
    el.style.left=x+"px";el.style.top=y+"px";
    document.body.append(el);
    el.addEventListener("animationend",()=>el.remove());
    setTimeout(()=>el.remove(),1500);
  }
  addEventListener("pointermove",e=>{
    if(e.pointerType!=="mouse" || !moving() || e.timeStamp-last<34)return;
    last=e.timeStamp;
    particle(e.clientX,e.clientY,false);
  });
  function shower(){
    if(moving()&&!document.hidden)particle(Math.random()*innerWidth*.9,Math.random()*innerHeight*.45,true);
    setTimeout(shower,4300+Math.random()*6800);
  }
  setTimeout(shower,3200);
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
