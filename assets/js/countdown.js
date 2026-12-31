(() => {
  // Set both fields when announced. Use an ISO timestamp with Malaysia offset +08:00.
  const event = { title: "", startsAt: "" };
  const confirmed = Boolean(event.title && Number.isFinite(Date.parse(event.startsAt)));
  const target = Date.parse(event.startsAt);
  const digits = document.getElementById("digits");
  const title = document.getElementById("event-title");
  const info = document.getElementById("event-time");
  const label = document.getElementById("event-label");
  if(!confirmed){
    digits.hidden=true;
    title.textContent="Date to be announced";
    info.textContent="Check Meetup or WhatsApp for the latest chapter schedule.";
    return;
  }
  title.textContent=event.title;
  info.textContent=new Intl.DateTimeFormat("en-MY",{
    timeZone:"Asia/Kuala_Lumpur", dateStyle:"full", timeStyle:"short"
  }).format(target)+" MYT";
  const caption="Until the event starts";
  digits.setAttribute("aria-label",caption+" in Malaysia");
  const heading=document.createElement("small");
  heading.textContent=caption+" · MYT";
  digits.append(heading);
  const values=["Days","Hours","Minutes","Seconds"].map(unit=>{
    const span=document.createElement("span"),value=document.createElement("b");
    span.append(value,unit);digits.append(span);return value;
  });
  function tick(){
    const left=Math.ceil((target-Date.now())/1000);
    if(left<=0){
      digits.hidden=true;
      label.textContent="CHAPTER EVENT · START TIME REACHED";
      return;
    }
    digits.hidden=false;
    const parts=[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60];
    values.forEach((el,i)=>{
      const value=String(parts[i]).padStart(2,"0");
      if(el.textContent!==value)el.textContent=value;
    });
    setTimeout(tick,1000-Date.now()%1000);
  }
  tick();
})();

(() => {
  const view=document.getElementById("poster-view");
  const zoom=document.getElementById("poster-zoom");
  const frame=view.querySelector("div");
  function enlarge(on){
    zoom.setAttribute("aria-pressed",String(on));
    frame.classList.toggle("enlarged",on);
    frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2;
    frame.scrollTop=0;
  }
  document.getElementById("poster-open").onclick=()=>{
    view.querySelector("img").src=document.querySelector(".poster-card img").src;
    view.showModal();
    enlarge(false);
  };
  zoom.onclick=()=>enlarge(!frame.classList.contains("enlarged"));
  document.getElementById("poster-close").onclick=()=>view.close();
  view.onclick=e=>{if(e.target===view)view.close()};
  const copy=document.getElementById("event-copy");
  let reset;
  copy.onclick=async()=>{
    const url=new URL(location.pathname,location.origin);
    url.hash="clock-panel";
    const status=copy.nextElementSibling;
    try{
      await navigator.clipboard.writeText(url.href);
      status.textContent="Event link copied";
      clearTimeout(reset);
      reset=setTimeout(()=>status.textContent="",3000);
    }catch{
      window.prompt(document.documentElement.lang==="ms"?"Salin pautan ini":"Copy this link",url.href);
    }
  };
})();
