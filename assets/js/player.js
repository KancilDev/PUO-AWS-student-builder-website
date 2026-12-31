(() => {
  // Keep native playback until the browser permits Web Audio.
  const audio=document.querySelector("#intro");
  const dock=document.querySelector(".music-dock");
  let scrollTimer;
  window.addEventListener("scroll",()=>{
    dock.classList.add("scrolling");
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(()=>dock.classList.remove("scrolling"),350);
  },{passive:true});
  let analyser, bins, contextAudio;
  async function attach(){
    if(analyser || !window.AudioContext || location.protocol==="file:")return;
    contextAudio ||= new AudioContext();
    await contextAudio.resume();
    if(analyser || contextAudio.state!=="running")return;
    analyser=contextAudio.createAnalyser();
    analyser.fftSize=512;
    analyser.smoothingTimeConstant=.64;
    bins=new Uint8Array(analyser.frequencyBinCount);
    const source=contextAudio.createMediaElementSource(audio);
    const fade=contextAudio.createGain();
    source.connect(fade).connect(contextAudio.destination);
    audio.addEventListener("playing",()=>{
      const now=contextAudio.currentTime;
      fade.gain.cancelScheduledValues(now);
      fade.gain.setValueAtTime(.01,now);
      fade.gain.linearRampToValueAtTime(1,now+.32);
    });
    source.connect(analyser);
    window.chapterAnalyser=analyser;
    for(const event of ["playing","pointerdown","keydown"])document.removeEventListener(event,attach,true);
  }
  for(const event of ["playing","pointerdown","keydown"])document.addEventListener(event,attach,true);
  const $=id=>document.getElementById(id);
  const introCount=4;
  const tracks=[
    ["Cornfield Chase","Hans Zimmer","cornfield-chase"],
    ["Dreaming of the Crash","Hans Zimmer","dreaming-of-the-crash"],
    ["Star Wars (Main Theme)","John Williams","star-wars-main"],
    ["The Imperial March (Darth Vader's Theme)","John Williams","imperial-march"],
    ["Pumped Up Kicks","Foster the People","pumped-up-kicks"],
    ["You Make My Dreams (Come True)","Daryl Hall & John Oates","you-make-my-dreams"],
    ["Rein Me In","Sam Fender & Olivia Dean","rein-me-in"],
    ["Earned It","The Weeknd","earned-it"],
    ["The Reason","Hoobastank","the-reason"],
    ["Kings & Queens (Sped Up)","Sped Up Mage & Syrex","kings-queens-sped-up"],
    ["Wheel in the Sky","Journey","wheel-in-the-sky"],
    ["Don't Stop Believin'","Journey","dont-stop-believin"],
    ["Young and Beautiful","Lana Del Rey","young-and-beautiful"],
    ["Swan Lake, Act II","Pyotr Ilyich Tchaikovsky","swan-lake"],
    ["Symphony No. 5, I. Allegro con brio","Ludwig van Beethoven","beethoven-5"],
    ["Somewhere Only We Know","Keane","somewhere-only-we-know"],
    ["The Emptiness Machine","Linkin Park","the-emptiness-machine"]
  ];
  let index=0,shuffle=false,repeat=false,waiting=true,bag=[];
  const history=[];
  const list=tracks.map(([name,artist],i)=>{
    const button=document.createElement("button");
    const number=document.createElement("span");
    number.textContent=String(i+1).padStart(2,"0");
    button.append(number,name);
    const credit=document.createElement("small");
    credit.textContent=artist;
    button.append(credit);
    button.onclick=()=>{bag=[];select(i);};
    $("tracks").append(button);
    return button;
  });
  function update(){
    $("song").textContent=tracks[index][0];
    $("queue-toggle").setAttribute("aria-label","Playlist · "+tracks[index][0]);
    list.forEach((b,i)=>b.setAttribute("aria-current",String(index===i)));

    $("play-song").setAttribute("aria-label",audio.paused?"Play":"Pause");
    document.body.classList.toggle("playing",!audio.paused);
  }
  async function play(){
    waiting=false;
    try{await audio.play();}
    catch(e){if(e.name==="NotAllowedError")waiting=true;update();}
  }
  function select(i,remember=true){
    if(remember && index!==i)history.push(index);
    if(history.length>100)history.shift();
    index=i;
    audio.src="assets/audio/"+tracks[i][2]+".mp3";
    update();play();
  }
  function next(){
    if(!shuffle || index<introCount-1)return select(index===tracks.length-1?introCount:index+1);
    if(!bag.length)bag=tracks.map((_,i)=>i).slice(introCount).filter(i=>i!==index);
    select(bag.splice(Math.floor(Math.random()*bag.length),1)[0]);
  }
  $("prev-song").onclick=()=>{bag=[];select(history.pop()??(index===0?tracks.length-1:index-1),false);};
  $("next-song").onclick=next;
  $("play-song").onclick=()=>audio.paused?play():audio.pause();
  $("shuffle").onclick=()=>{bag=[];shuffle=!shuffle;$("shuffle").setAttribute("aria-pressed",shuffle);};
  $("repeat").onclick=()=>{repeat=!repeat;$("repeat").setAttribute("aria-pressed",repeat);};
  function expand(open){
    $("queue").hidden=!open;
    $("queue-toggle").setAttribute("aria-expanded",open);
  }
  $("queue-toggle").onclick=()=>expand($("queue").hidden);
  $("close-list").onclick=()=>{expand(false);$("queue-toggle").focus();};
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!document.fullscreenElement&&!$("queue").hidden)$("close-list").click();
  });
  for(const event of ["click","keydown","touchend"])document.addEventListener(event,e=>{
    if(!e.target.closest(".music-dock")){
      if(waiting)play();
      if(event==="click")expand(false);
    }
  },true);
  $("music-volume").oninput=()=>{
    audio.volume=Number($("music-volume").value)/100;
    audio.muted=!audio.volume;
  };
  $("music-volume").oninput();
  audio.onplaying=audio.onpause=update;
  audio.onended=()=>{if(repeat){audio.currentTime=0;play();}else next();};
  const meter=$("meter").getContext("2d");
  const concert=window.createConcert(audio,list);
  let last=0;
  function draw(t){
    requestAnimationFrame(draw);
    if(t-last<50)return;
    last=t;
    const active=analyser&&!audio.paused&&!audio.muted&&document.body.classList.contains("running");
    if(active)analyser.getByteFrequencyData(bins);
    concert(t,active ? bins : null,index);
    window.lightObservatory?.(t,active ? bins : null);
    meter.clearRect(0,0,64,48);meter.fillStyle="#d99939";
    [1,3,6,10,16,27,48].forEach((bin,i)=>{
      const h=active?4+bins[bin]*.16:6+14*Math.sin(i*.52);
      meter.fillRect(9*i,24-h/2,6,h);
    });
  }
  update();draw(0);play();
})();
