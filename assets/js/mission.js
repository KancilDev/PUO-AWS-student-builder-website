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
  // Follow the selected route with one light pulse, keeping labels upright.
  const map=$("mc-map");
  function mark(tag,id){
    const el=document.createElementNS(map.namespaceURI,tag);
    el.id=id;
    map.append(el);
    return el;
  }
  const packet=mark("circle","mc-packet");
  packet.setAttribute("r",2.2);
  const destination=mark("text","mc-destination");
  const origin=mark("text","mc-origin");
  origin.setAttribute("x",273);
  origin.setAttribute("y",96);
  origin.textContent="Ipoh";
  const offset=zone=>new Intl.DateTimeFormat("en-US",{timeZone:zone,timeZoneName:"longOffset"}).formatToParts().find(p=>p.type==="timeZoneName").value;
  function difference(zone){
    const match=offset(zone).match(/GMT([+-])(\d+):(\d+)/);
    const delta=(match?(match[1]==="-"?-1:1)*(Number(match[2])+Number(match[3])/60):0)-8;
    const ms=document.documentElement.lang==="ms";
    if(!delta)return ms?"Waktu sama dengan Ipoh":"Same time as Ipoh";
    const hours=Math.abs(delta);
    if(ms)return hours+" jam "+(delta>0?"mendahului":"di belakang")+" Ipoh";
    return hours+(hours===1?" hour":" hours")+(delta>0?" ahead of":" behind")+" Ipoh";
  }
  let lastRoute;
  function update(){
    $("mc-time").textContent="IPOH · "+ipoh.format();
    const [city,code,x,y,zone]=regions[select.selectedIndex];
    $("mc-local").textContent=code+" · "+clocks[select.selectedIndex].format()+" · "+difference(zone);
    if(lastRoute===code)return;
    lastRoute=code;
    destination.textContent=city;
    destination.setAttribute("x",x>300?x-7:x+6);
    destination.setAttribute("y",y+12);
    destination.setAttribute("text-anchor",x>300?"end":"start");
    const path=$("mc-routes").querySelectorAll("path")[select.selectedIndex];
    packet.style.offsetPath='path("'+path.getAttribute("d")+'")';
    [...$("mc-routes").children].forEach((el,i)=>el.classList.toggle("chosen",Math.floor(i/3)===select.selectedIndex));
  }
  document.addEventListener("chapter-language",update);
  select.onchange=update;update();setInterval(update,10000);


  // Each round visits every destination once. Snapshot clocks together for fair comparisons.
  const challenge=document.createElement("section");
  challenge.id="region-game";
  challenge.innerHTML='<header><strong></strong><span></span></header><ol aria-hidden="true"></ol><p id="route-prompt" aria-live="polite"></p><div role="group" aria-labelledby="route-prompt"></div><output></output><button type="button" class="retry" hidden></button><button type="button" class="advance"></button>';
  map.parentElement.append(challenge);
  const choices=challenge.querySelector("div");
  const advance=challenge.querySelector(".advance");
  const feedback=challenge.querySelector("output");
  const shuffle=items=>{
    for(let i=items.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  };
  let order,turn,score,answer,options,when;
  const retry=challenge.querySelector(".retry");
  const steps=challenge.querySelector("ol");
  let results=[],timeQuestions;
  function keepVisible(){
    const rect=challenge.getBoundingClientRect();
    if(rect.bottom>innerHeight-108 || rect.top<84)
      challenge.scrollIntoView({block:"center",behavior:"instant"});
  }
  function question(){
    const target=order[turn];
    options=shuffle([target,...shuffle(regions.map((_,i)=>i).filter(i=>i!==target)).slice(0,2)]);
    answer=null;
    when=new Date();
    drawQuestion();
  }
  function drawQuestion(){
    const ms=document.documentElement.lang==="ms";
    const pick=(en,bm)=>ms?bm:en;
    const done=turn===order.length;
    const target=order[turn];
    challenge.querySelector("strong").textContent=pick("Region challenge","Cabaran rantau");
    const total=order.length;
    challenge.querySelector("header span").textContent=(done?"✦ "+score:turn+1)+" / "+total;
    steps.replaceChildren(...order.map((_,i)=>{
      const step=document.createElement("li");
      step.className=i<results.length?(results[i]?"hit":"miss"):i===turn?"current":"";
      step.textContent=i<results.length?(results[i]?"✓":"×"):i+1;
      return step;
    }));
    retry.hidden=!done || score===total;
    retry.textContent=pick("Retry missed","Cuba semula")+" ("+(total-score)+")";
    const prompt=challenge.querySelector("p");
    choices.replaceChildren();
    feedback.textContent="";
    advance.hidden=!done && answer===null;
    if(done){
      prompt.textContent=score===total?pick("All routes correct!","Semua laluan betul!"):
        pick("You matched ","Anda memadankan ")+score+pick(" of "," daripada ")+total+pick(" destinations."," destinasi.");
      if(score<total)feedback.textContent=pick("Review · ","Ulang kaji · ")+order.filter((_,i)=>!results[i]).map(i=>regions[i][0]).join(", ");
      advance.textContent=pick("Play again","Main lagi");
      return;
    }
    const [city,code]=regions[target];
    const local=clocks[target].format(when);
    prompt.textContent=timeQuestions.has(target) ?
      pick("Ipoh is at ","Waktu di Ipoh ialah ")+ipoh.format(when)+pick(". Which destination shows ",". Destinasi manakah menunjukkan ")+local+"?" :
      pick("Which destination uses ","Destinasi manakah menggunakan kod ")+code+"?";
    for(const i of options){
      const button=document.createElement("button");
      button.type="button";
      button.textContent=regions[i][0];
      button.disabled=answer!==null;
      if(button.disabled){
        button.className=i===target?"hit":i===answer?"miss":"";
        if(i===target)button.textContent="✓ "+button.textContent;
        else if(i===answer)button.textContent="× "+button.textContent;
      }
      button.onclick=()=>{
        answer=i;
        results.push(i===target);
        if(i===target) {
          data.routes=[...new Set([...(data.routes||[]),code])];
          save();
        }
        if(i===target)score++;
        select.selectedIndex=target;
        update();
        drawQuestion();
        advance.focus({preventScroll:true});
        keepVisible();
      };
      choices.append(button);
    }
    if(answer!==null){
      const describe=i=>regions[i][0]+" · "+(timeQuestions.has(target)?
        clocks[i].format(when)+" ("+difference(regions[i][4])+")":regions[i][1]);
      feedback.textContent=answer===target?pick("Correct! ","Tepat! ")+city+" · "+code+" · "+local:
        pick("Correct match — ","Padanan betul — ")+describe(target)+"\n"+pick("Your choice — ","Pilihan anda — ")+describe(answer);
    }
    advance.textContent=turn===total-1?pick("See score","Lihat markah"):pick("Next route →","Laluan seterusnya →");
  }
  function restart(){
    order=shuffle(regions.map((_,i)=>i));
    timeQuestions=new Set(order.filter((_,i)=>i%2));
    results=[];
    turn=score=0;
    question();
  }
  retry.onclick=()=>{
    order=shuffle(order.filter((_,i)=>!results[i]));
    turn=score=0;
    results=[];
    question();
    choices.firstChild.focus({preventScroll:true});
    keepVisible();
  };
  advance.onclick=()=>{
    if(turn===order.length)restart();
    else if(++turn===order.length)drawQuestion();
    else question();
    (choices.firstChild || (retry.hidden?advance:retry)).focus({preventScroll:true});
    keepVisible();
  };
  document.addEventListener("chapter-language",drawQuestion);
  restart();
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
    $("region-game").dataset.mastered=data.routes?.length||0;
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
