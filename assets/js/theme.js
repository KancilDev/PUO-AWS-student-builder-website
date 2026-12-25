(() => {
  const root=document.documentElement;
  try { if(localStorage.puoTheme==="light") root.dataset.theme="light"; } catch {}
  document.addEventListener("DOMContentLoaded",()=>{
    const toggle=document.createElement("button");
    toggle.className="theme-toggle";
    document.body.append(toggle);
    function label(){
      const dark=root.dataset.theme==="dark";
      toggle.textContent=dark?"☀":"☾";
      toggle.title=dark?"Switch to light mode":"Switch to dark mode";
      toggle.setAttribute("aria-label",toggle.title);
    }
    label();
    toggle.onclick=()=>{
      function switchTheme(){
        root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";
        try {localStorage.puoTheme=root.dataset.theme;}catch{}
        label();
        document.dispatchEvent(new Event("palette"));
      }
      if(document.startViewTransition && document.body.classList.contains("running"))
        document.startViewTransition(switchTheme);
      else switchTheme();
    };
    const audio=document.querySelector("#intro");
    const slider=document.querySelector("#music-volume");
    const gestures=["click","keydown","touchend"];
    function disarm(){
      gestures.forEach(type=>document.removeEventListener(type,start,true));
    }
    async function start(){
      try { await audio.play(); disarm(); }
      catch(error){
        if(error.name==="NotAllowedError"){
          gestures.forEach(type=>document.addEventListener(type,start,true));
        }
      }
    }
    slider.oninput=()=>{
      audio.volume=Number(slider.value)/100;
      audio.muted=audio.volume===0;
    };
    slider.oninput();
    audio.onplaying=()=>document.body.classList.add("playing");
    audio.onpause=()=>document.body.classList.remove("playing");
    const playlist=["assets/audio/pumped-up-kicks.mp3","assets/audio/you-make-my-dreams.mp3","assets/audio/ordinary-wedding.mp3"];
    let track=0;
    audio.onended=()=>{
      audio.src=playlist[track];
      track=(track+1)%playlist.length;
      start();
    };
    start();
  });
})();