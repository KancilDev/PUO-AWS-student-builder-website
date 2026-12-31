(() => {
  const q=s=>document.querySelector(s);
  const tr=(en,ms)=>document.documentElement.lang==="ms"?ms:en;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const motion=()=>!reduced.matches && document.body.classList.contains("running");
  function layer(parent,name,html=""){
    const el=document.createElement("div");
    el.className=name;
    el.setAttribute("aria-hidden","true");
    el.innerHTML=html;
    parent.append(el);
    return el;
  }

  const gallery=document.createElement("dialog");
  gallery.id="art-tour";
  gallery.innerHTML='<img alt=""><div class="tour-buttons"><button>←</button><span aria-live="polite"></span><button>→</button><button>⛶</button><button>×</button></div>';
  document.body.append(gallery);
  const art=gallery.querySelector("img");
  const [back,next,full,exit]=gallery.querySelectorAll("button");
  const scenes=[
    ["orb-dawn.webp","Orbital dawn","Fajar orbit"],["floating-jedi.webp","Adrift","Terapung"],
    ["canyon.webp","The canyon","Ngarai"],["voucher-aurora.png","Polar light","Cahaya kutub"],
    ["badge-aurora.png","The night sky","Langit malam"],["photo-lab.webp","Star chart","Carta bintang"],
    ["lab-orbit.webp","Deep space","Angkasa lepas"],["event-observatory.webp","Observatory","Balai cerap"],
    ["laurel-hall.webp","Hall of Fame","Dewan Kemasyhuran"],["team-bridge.webp","The bridge","Jambatan"],
    ["lakeside.webp","Lakeside","Tepi tasik"]
  ];
  let current=0,touch;
  function show(i){
    current=(i+scenes.length)%scenes.length;
    const [src,en,ms]=scenes[current];
    art.src="assets/img/"+src;
    art.alt=tr(en,ms);
    gallery.querySelector("span").textContent=art.alt+" · "+(current+1)+"/"+scenes.length;
  }
  q("#explore-art").onclick=()=>{show(current);gallery.showModal();exit.focus()};
  back.onclick=()=>show(current-1);
  next.onclick=()=>show(current+1);
  exit.onclick=()=>gallery.close();
  gallery.onkeydown=e=>{
    if(e.key==="ArrowRight")next.click();
    if(e.key==="ArrowLeft")back.click();
  };
  gallery.ontouchstart=e=>{touch=e.touches[0].clientX};
  gallery.ontouchend=e=>{
    const x=e.changedTouches[0].clientX-touch;
    if(Math.abs(x)>60)show(current-Math.sign(x));
  };
  // A modal dialog cannot itself enter native fullscreen.
  full.hidden=!document.fullscreenEnabled;
  let ownsScreen=false;
  full.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else {await document.documentElement.requestFullscreen();ownsScreen=true}
    }catch{full.hidden=true}
  };
  gallery.onclose=()=>{
    if(ownsScreen && document.fullscreenElement)document.exitFullscreen();
    ownsScreen=false;
  };

  const tasks=[...document.querySelectorAll(".route input")];
  const stars=layer(q(".study-meter").parentElement,"study-stars","<i></i><i></i><i></i>");
  q(".study-meter").before(stars);
  function syncStars(){
    tasks.forEach((t,i)=>stars.children[i].classList.toggle("lit",t.checked));
  }
  q(".route").addEventListener("change",syncStars);
  syncStars();

  const tally=document.createElement("p");
  tally.className="badge-tally";
  tally.setAttribute("role","status");
  q(".badge-clock").after(tally);
  const checks=[];
  function update(){
    tally.textContent=tr("Personal checklist","Senarai semak peribadi")+" · "+checks.filter(b=>b.getAttribute("aria-pressed")==="true").length+" / "+checks.length+
      tr(" · Not synced with AWS"," · Tidak diselaraskan dengan AWS");
  }
  // The final group is the archive of retired badges.
  const groups=[...document.querySelectorAll(".badge-instructions details")];
  for(const group of groups.slice(0,-1)){
    for(const img of group.querySelectorAll("li img")){
      const button=document.createElement("button");
      button.className="collect-mark";
      const key="puo.check."+img.getAttribute("src").split("/").pop();
      img.replaceWith(button);
      button.append(img);
      checks.push(button);
      let done=false;
      try{done=localStorage.getItem(key)==="1"}catch{}
      button.setAttribute("aria-pressed",String(done));
      button.onclick=()=>{
        done=!done;
        button.setAttribute("aria-pressed",String(done));
        try{localStorage.setItem(key,done?"1":"0")}catch{}
        update();
        if(!done||!motion())return;
        for(let n=0;n<10;n++){
          const spark=document.createElement("i");
          button.append(spark);
          const angle=n*36;
          spark.animate([{transform:"rotate("+angle+"deg) translateY(15px)"},{transform:"rotate("+angle+"deg) translateY(52px)",opacity:0}],{duration:650,easing:"ease-out"}).onfinish=()=>spark.remove();
        }
      };
    }
  }
  function captions(){
    q("#explore-art").textContent=tr("Explore artwork","Terokai karya");
    gallery.setAttribute("aria-label",q("#explore-art").textContent);
    [back,next,full,exit].forEach((b,i)=>b.setAttribute("aria-label",tr(["Previous artwork","Next artwork","Toggle fullscreen","Close gallery"][i],["Karya sebelumnya","Karya seterusnya","Togol skrin penuh","Tutup galeri"][i])));
    for(const b of checks){
      b.title=tr("Mark as collected","Tandakan sebagai dikumpul")+" · "+b.parentElement.querySelector("strong").textContent;
      b.setAttribute("aria-label",b.title);
    }
    update();
  }
  captions();
  document.addEventListener("chapter-language",captions);

  const hologram=layer(q(".chart-window"),"chart-plane hologram-plane");
  const halo=layer(hologram,"service-projection");
  const services=[...document.querySelectorAll("#services button")];
  function project(i){
    const icon=window.puoIcons.get(["S3","Lambda","DynamoDB","EC2"][i]);
    if(!icon)return;
    const img=new Image();
    img.alt="";
    img.src="assets/img/"+icon[0];
    halo.replaceChildren(img);
  }
  services.forEach((b,i)=>b.addEventListener("click",()=>project(i)));
  project(0);
  for(const honor of document.querySelectorAll(".honor")){
    const photo=honor.querySelector(".honor-top img");
    if(!photo)continue;
    honor.addEventListener("pointermove",e=>{
      if(!motion())return;
      const rect=honor.getBoundingClientRect();
      photo.style.setProperty("--shine",360*(e.clientX-rect.left)/rect.width+"deg");
    });
  }
  layer(q(".site-footer"),"departure",'<svg viewBox="0 0 80 44"><path fill="#ffcc72" d="M0 22L33 17V27Z"/><path fill="#c0fffa" d="M20 2L79 22L20 42L33 22Z"/><path fill="#287e8a" d="M33 22L79 22L20 42Z"/></svg>');
  layer(q("#hero"),"starfall","<i></i><i></i><i></i>");
  const lights=[];
  const visible=new IntersectionObserver(entries=>{
    for(const e of entries)e.target.classList.toggle("lit-scene",e.isIntersecting);
  });
  for(const host of [q("#hero"),q(".about-art"),q(".badge-scene"),q(".poster-card"),gallery]){
    const glow=layer(host,"sky-light","<i></i><i></i><i></i>");
    visible.observe(glow);
    lights.push(glow);
  }
  let previous=0;
  window.lightObservatory=(t,bins)=>{
    const intensity=bins&&motion()&&document.documentElement.dataset.theme==="dark"?
      Math.round((bins[2]+bins[5]+bins[14])/38)/20:0;
    if(previous===intensity)return;
    previous=intensity;
    for(const light of lights)if(!intensity||light.classList.contains("lit-scene"))light.style.setProperty("--pulse",intensity);
  };
})();
