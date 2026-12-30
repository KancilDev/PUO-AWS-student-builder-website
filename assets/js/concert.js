// Share the player's analyser and frame clock with the chapter orchestra.
window.createConcert = function(audio, tracks) {
  const $ = id => document.getElementById(id);
  const panel = $("concert"), expand = $("expand-stage"), play = $("concert-play");
  const canvas = $("lights"), ctx = canvas.getContext("2d");
  const dock = document.querySelector(".music-dock");
  const seek = $("seek");
  const colors = ["#ffb754","#ff4327","#22edbe","#ff8870","#54baff","#af64ff",
    "#ff7c27","#ff4891","#ff700d","#ff9814","#ad72ff","#80ceff","#ffb337","#ff9786"];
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
    window.drawProjection(now,level,bass,mids);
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
