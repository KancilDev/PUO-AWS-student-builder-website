(() => {
  const $=id=>document.getElementById(id);
  const honors=[...document.querySelectorAll(".honor")];
  $("mc-team").textContent=document.querySelectorAll(".team-card").length;
  $("mc-stars").textContent=honors.length;
  const syncEvent=()=>$("mc-event").textContent=$("event-title").textContent;
  syncEvent();
  new MutationObserver(syncEvent).observe($("event-title"),{childList:true});

  const regions=[
    ["Tokyo","ap-northeast-1",320,54,"Asia/Tokyo"],
    ["Sydney","ap-southeast-2",331,124,"Australia/Sydney"],
    ["Mumbai","ap-south-1",253,71,"Asia/Kolkata"],
    ["Frankfurt","eu-central-1",189,40,"Europe/Berlin"],
    ["N. Virginia","us-east-1",103,51,"America/New_York"],
    ["São Paulo","sa-east-1",133,114,"America/Sao_Paulo"]
  ];
  const select=$("mc-region");
  const clock=zone=>new Intl.DateTimeFormat("en-GB",{timeZone:zone,weekday:"short",hour:"2-digit",minute:"2-digit"});
  const ipoh=clock("Asia/Kuala_Lumpur");
  const clocks=regions.map(([name,code,x,y,zone],i)=>{
    select.add(new Option(name,code));
    const route=document.createElementNS("http://www.w3.org/2000/svg","path");
    route.setAttribute("d","M281 85 Q "+(281+x)/2+" "+(Math.min(85,y)-12-Math.abs(x-281)*.17)+" "+x+" "+y);
    route.style.animationDelay=-i*.3+"s";
    $("mc-routes").append(route);
    const point=document.createElementNS(route.namespaceURI,"circle");
    point.setAttribute("cx",x);point.setAttribute("cy",y);point.setAttribute("r",2);
    $("mc-routes").append(point);
    const target=point.cloneNode();
    target.setAttribute("r",7);
    target.setAttribute("class","target");
    target.onclick=()=>{select.selectedIndex=i;update()};
    $("mc-routes").append(target);
    return clock(zone);
  });
  function update(){
    $("mc-time").textContent="IPOH · "+ipoh.format();
    $("mc-local").textContent=select.value+" · "+clocks[select.selectedIndex].format();
    [...$("mc-routes").children].forEach((el,i)=>el.classList.toggle("chosen",Math.floor(i/3)===select.selectedIndex));
  }
  select.onchange=update;update();setInterval(update,10000);

  const key="puo-missions-v1";
  let data={projects:[],quiz:false,stars:[]};
  try{Object.assign(data,JSON.parse(localStorage.getItem(key)))}catch{}
  const badges=[
    ["Navigator","✦","Visit all three stars in the Hall of Fame.","hall-of-fame",()=>data.stars.length===honors.length],
    ["Scholar","✧","Score 5/5 on the AWS quiz.","learn",()=>data.quiz],
    ["Architect","⬡","Simulate every arrow in a diagram with at least two connections.","builder",()=>data.projects.length>0]
  ];
  const medals=badges.map(([name,icon,task,id])=>{
    const row=document.createElement("div");
    row.innerHTML='<button type="button" aria-pressed="false"><span><i>'+icon+'</i><i>PUO</i></span></button><a href="#'+id+'"><strong>'+name+'</strong> · <em></em><br>'+task+'</a>';
    const button=row.firstChild;
    button.setAttribute("aria-label","Flip "+name+" badge");
    button.onclick=()=>button.setAttribute("aria-pressed",String(button.getAttribute("aria-pressed")!=="true"));
    $("medals").append(row);
    return row;
  });
  function render(){
    $("mc-builds").textContent=data.projects.length;
    const record=$("record");
    record.disabled=!(data.quiz && data.projects.length);
    if(!record.disabled)record.textContent="Personalise your lab record";
    medals.forEach((row,i)=>{
      const earned=badges[i][4]();
      row.classList.toggle("earned",earned);
      row.querySelector("em").textContent=earned?"Collected":"Start ↗";
    });
  }
  function save(){
    render();
    try{localStorage.setItem(key,JSON.stringify(data))}
    catch{$("mc-save").textContent="Progress is available for this visit only."}
  }
  render();
  document.addEventListener("perfect-quiz",()=>{data.quiz=true;save()});
  document.addEventListener("project-traced",e=>{
    // Store a compact local fingerprint instead of diagram contents.
    let hash=0;
    for(const c of e.detail)hash=(Math.imul(31,hash)+c.charCodeAt(0))|0;
    if(!data.projects.includes(hash)){data.projects.push(hash);save()}
  });
  honors.forEach((card,i)=>{
    const a=document.createElement("a");
    card.id="builder-star-"+i;
    a.href="#"+card.id;
    a.textContent=card.querySelector("h3").textContent;
    a.classList.toggle("visited",data.stars.includes(i));
    a.onclick=()=>{
      if(!data.stars.includes(i)){data.stars.push(i);save()}
      a.classList.add("visited");
    };
    $("constellation").append(a);
  });
})();
