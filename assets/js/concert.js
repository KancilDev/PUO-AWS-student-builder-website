// Share the player's analyser and frame clock with the chapter orchestra.
window.createConcert = function(audio, tracks) {
  const $ = id => document.getElementById(id);
  const panel = $("concert"), expand = $("expand-stage"), play = $("concert-play");
  const canvas = $("lights"), ctx = canvas.getContext("2d");
  const dock = document.querySelector(".music-dock");
  const seek = $("seek");
  const colors = ["#ffda93","#82caff","#ffb754","#ff4327","#22edbe","#ff8870","#54baff","#af64ff",
    "#ff7c27","#ff4891","#ff700d","#ff9814","#ad72ff","#80ceff","#ffb337","#ff9786","#ff547a"];
  const anthem=createAnthem(audio);
  const camera=document.querySelector(".study-camera");

  const eq = document.createElement("canvas");
  eq.width=64; eq.height=64;
  eq.setAttribute("aria-hidden","true");
  const bars=eq.getContext("2d");
  const format = s => Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
  function timeline(){
    const valid=Number.isFinite(audio.duration) && audio.duration>0;
    seek.disabled=!valid;
    seek.max=valid?audio.duration:100;
    seek.value=audio.currentTime;
    $("elapsed").textContent=format(audio.currentTime);
    $("duration").textContent=valid?format(audio.duration):"–:––";
    seek.setAttribute("aria-valuetext",format(audio.currentTime));
    dock.style.setProperty("--played",(valid?100*audio.currentTime/audio.duration:0)+"%");
  }
  for(const event of ["durationchange","timeupdate","emptied"])audio.addEventListener(event,timeline);
  seek.oninput=()=>{if(!seek.disabled)audio.currentTime=Number(seek.value)};
  play.onclick=()=>$("play-song").click();
  function label(){
    play.textContent=audio.paused?"▶":"Ⅱ";
    play.setAttribute("aria-label",audio.paused?"Play":"Pause");
  }
  for(const event of ["play","pause"])audio.addEventListener(event,label);
  timeline();label();
  expand.hidden=!document.fullscreenEnabled;
  expand.onclick=async()=>{
    try{
      if(document.fullscreenElement===panel)await document.exitFullscreen();
      else await panel.requestFullscreen();
    }catch{expand.hidden=true;}
  };
  document.addEventListener("fullscreenchange",()=>{
    const full=document.fullscreenElement===panel;
    expand.textContent=full?"×":"⛶";
    expand.title=full?"Exit fullscreen":"Fullscreen orchestra";
    expand.setAttribute("aria-label",expand.title);
    canvas.width=full?1800:900;canvas.height=canvas.width/3;
    ctx.setTransform(canvas.width/900,0,0,canvas.width/900,0,0);
  });

  let current=-1,phase=0,last=0,level=0,lit=false;
  const stars=Array.from({length:74},(_,i)=>({
    x:(i*347)%900,y:(i*113)%300,speed:9+i%23,size:1+i%3
  }));
  function glow(x,y,r,color,alpha){
    const light=ctx.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);light.addColorStop(1,color+"00");
    ctx.globalAlpha=alpha;ctx.fillStyle=light;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  return function frame(now,bins,index){
    if(index!==current){
      current=index;
      camera?.style.setProperty("--scene-color",colors[index]);
      dock.style.setProperty("--concert",colors[index]);
      $("concert-title").textContent=$("song").textContent;
      tracks[index].querySelector("span").append(eq);
      timeline();
    }
    const dt=Math.min(.1,(now-last)/1000);last=now;
    const bass=bins?(bins[1]+bins[2]+bins[3])/765:0;
    const mids=bins?(bins[6]+bins[11]+bins[16])/765:0;
    const high=bins?(bins[24]+bins[42]+bins[63])/765:0;
    level+=(bass-level)*dt*7;
    if(!document.body.classList.contains("running"))level=0;
    if(level<.01)level=0;
    window.skyBeat=bins?level:0;
    anthem(now,bass,level);
    $("play-song").style.setProperty("--pulse",Math.round(level*19)+"px");
    if(camera && camera.closest("#path.in-view")){
      camera.style.setProperty("--energy", Math.min(1,level*.8+mids*.55).toFixed(2));
    }
    if($("queue").hidden)return;
    eq.hidden=!bins;
    if(bins){
      bars.clearRect(0,0,64,64);bars.fillStyle="#191622";
      [2,5,10,18,35].forEach((bin,i)=>{
        const h=6+bins[bin]*.15;
        bars.fillRect(10+i*10,32-h/2,5,h);
      });
    }
    if(!level&&!mids&&!high&&!lit)return;
    ctx.clearRect(0,0,900,300);
    lit=!!(level||mids||high);
    if(!lit)return;
    phase+=dt*(.55+level);
    // Pivot the raised arm and slide each bow along its own axis.
    const painting=panel.querySelector('.queue-art');
    if(painting.naturalWidth){
      ctx.save();
      ctx.globalCompositeOperation='source-over';
      if(document.body.classList.contains('anthem'))
        ctx.filter='grayscale(1) sepia(1) saturate(6) hue-rotate(-38deg) brightness(.7)';
      const stroke=Math.sin(phase*5)*Math.min(1,level+mids);
      function move(x,y,rx,ry,angle,dx,dy,tilt){
        ctx.save();
        ctx.beginPath();ctx.ellipse(x,y,rx,ry,tilt,0,Math.PI*2);ctx.clip();
        ctx.translate(x+dx,y+dy);ctx.rotate(angle);ctx.translate(-x,-y);
        ctx.drawImage(painting,0,0,900,300);
        ctx.restore();
      }
      move(630,90,37,82,.085*stroke,stroke*3,stroke*2,.49);
      move(154,163,16,91,0,stroke*3,-stroke*6,.46);
      move(257,167,12,54,0,-stroke*2,stroke*4,.45);
      ctx.restore();
    }
    ctx.globalCompositeOperation="lighter";
    const color=colors[index];
    // Trace the painted baton from the conductor's wrist with a fading beat arc.
    const swing = Math.min(1, level * .7 + mids * .6);
    const angle = -1.03 + .52 * swing;
    ctx.save();
    ctx.translate(641,84);
    ctx.globalAlpha = swing * .78;
    ctx.strokeStyle = "#ffe5aa";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.lineTo(75*Math.cos(angle),75*Math.sin(angle));
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0,0,75,-1.03,angle);
    ctx.stroke();
    glow(75*Math.cos(angle),75*Math.sin(angle),19,"#ffdc88",swing);
    ctx.restore();
    glow(450,220,270,color,.42*level);
    glow(138,179,158,"#ffbf58",.55*mids);
    glow(785,180,170,color,.6*mids);
    // Project moving stage beams from the two arches.
    for(const side of [-1,1]){
      const x=450+side*310,spot=450+side*(140+120*Math.sin(phase*.73));
      const beam=ctx.createLinearGradient(0,0,0,300);
      beam.addColorStop(0,"#fff6db");beam.addColorStop(1,color+"00");
      ctx.fillStyle=beam;ctx.globalAlpha=.12*level+.28*high;
      ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(spot-104,300);ctx.lineTo(spot+104,300);ctx.fill();
    }
    for(const [i,star] of stars.entries()){
      const y=300-((star.y+phase*star.speed)%300);
      const x=star.x+Math.sin(phase+i)*17;
      ctx.globalAlpha=Math.min(1,level*.42+high)*Math.sin(Math.PI*y/300);
      ctx.fillStyle=i%3?"#ffe6a2":color;
      if(i%12===0){
        ctx.font="24px serif";ctx.fillText(i%24?"♪":"♫",x,y);
      }else ctx.fillRect(x,y,star.size,star.size);
    }
    for(let i=0;i<3;i++){
      ctx.globalAlpha=level*.52;ctx.strokeStyle=i?color:"#ffde9b";ctx.lineWidth=2;
      ctx.beginPath();
      for(let x=0;x<=900;x+=6){
        const y=277+i*6+Math.sin(x*.025-phase*3+i*.5)*(6+18*mids);
        ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha=1;
  };
};

// The eclipse follows the existing playback clock.
function createAnthem(audio){
  const hero=document.querySelector('.hero-visual');
  const layer=document.createElement('canvas');
  layer.width=960;layer.height=600;layer.className='eclipse';
  hero.append(layer);
  const ctx=layer.getContext('2d');
  ctx.scale(2,2);
  ctx.translate(240,150);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let active=false;
  return (now,bass,level)=>{
    const on=!audio.paused && !reduced.matches && document.body.classList.contains('running')
      && audio.currentSrc.endsWith('/the-emptiness-machine.mp3');
    if(active!==on){
      active=on;
      document.body.classList.toggle('anthem',on);
    }
    if(!on)return;
    const t=audio.currentTime;
    const peak=[[36,62],[90,114],[142,183]].reduce((v,[a,b])=>Math.max(v,Math.min(1,t-a,b-t)),0);
    const power=Math.max(0,Math.min(1,t/5,(190-t)/7))*(.3+.42*peak+.28*level);
    if(!hero.closest('.in-view'))return;
    ctx.clearRect(-240,-150,480,300);
    const corona=ctx.createRadialGradient(0,0,65,0,0,139);
    for(const [stop,color] of [[0,'#08000a50'],[.42,'#290012aa'],[.46,'#fffbce'],[.49,'#ff3116'],[1,'#f3000000']])corona.addColorStop(stop,color);
    ctx.globalAlpha=power;ctx.fillStyle=corona;ctx.fillRect(-140,-140,280,280);
    ctx.strokeStyle='#ffb882';
    for(let i=0;i<3;i++){
      const f=(t*.72+i/3)%1;
      ctx.globalAlpha=power*(1-f)*(.18+bass*.55);
      ctx.beginPath();ctx.arc(0,0,100+f*65,0,Math.PI*2);ctx.stroke();
    }
    for(let i=0;i<70;i++){
      const f=(t*.23+i*.618)%1;
      ctx.globalAlpha=power*Math.sin(f*Math.PI);ctx.fillStyle=i%3?'#ff6530':'#ffe6ac';
      ctx.fillRect(Math.sin(i*13)*200+Math.sin(t+i)*9,150-f*300,1,1+i%3);
    }
    for(const side of [-1,1]){
      ctx.globalAlpha=power*(.15+peak*.55+bass*.25);
      ctx.beginPath();ctx.moveTo(side*90,-44);
      for(let j=1;j<=28;j++)ctx.lineTo(side*(90+j*5),-44-j*2+Math.sin(j*27+t*3)*7+Math.sin(j*.6+t)*9);
      ctx.stroke();
    }
  };
}
