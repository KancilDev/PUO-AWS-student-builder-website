(() => {
  // Set both fields when announced. Use an ISO timestamp with Malaysia offset +08:00.
  const event = { title: "", startsAt: "" };
  const confirmed = Boolean(event.title && Number.isFinite(Date.parse(event.startsAt)));
  const target = Date.parse(confirmed ? event.startsAt : "2027-01-01T00:00:00+08:00");
  const digits = document.getElementById("digits");
  const title = document.getElementById("event-title");
  const info = document.getElementById("event-time");
  const label = document.getElementById("event-label");
  title.textContent = confirmed ? event.title : "Planned for January 2027";
  info.textContent = confirmed ? new Intl.DateTimeFormat("en-MY",{
    timeZone:"Asia/Kuala_Lumpur", dateStyle:"full", timeStyle:"short"
  }).format(target)+" MYT" : "Exact event date and time to be announced.";
  const caption=confirmed?"Until the event starts":"Until January begins";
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
      if(confirmed){
        label.textContent="CHAPTER EVENT · START TIME REACHED";
      }else{
        title.textContent="Date to be announced";
        info.textContent="Check Meetup or WhatsApp for the latest chapter schedule.";
      }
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
