(() => {
  const audio=document.querySelector("#intro");
  const $=id=>document.getElementById(id);
  const introCount=2;
  const tracks=[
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
    ["Young and Beautiful","Lana Del Rey","young-and-beautiful"]
  ];
  let index=0,shuffle=false,repeat=false,bag=[];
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

    try{await audio.play();}
    catch(e){update();}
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
    if(e.key==="Escape"&&!$("queue").hidden)$("close-list").click();
  });
  $("music-volume").oninput=()=>{
    audio.volume=Number($("music-volume").value)/100;
    audio.muted=!audio.volume;
  };
  $("music-volume").oninput();
  audio.onplaying=audio.onpause=update;
  audio.onended=()=>{if(repeat){audio.currentTime=0;play();}else next();};
  update();
})();
