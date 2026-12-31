(() => {
  const get = id => document.getElementById(id);
  const services = [
    ["Amazon S3","Object storage","folder","Keep the original photos and thumbnails in a bucket. Each file has a key, such as photos/team.jpg.","https://aws.amazon.com/s3/"],
    ["AWS Lambda","Event processing","zap","When a photo arrives, an S3 event can trigger a function to resize it. Write thumbnails to a separate prefix to avoid triggering the same function again.","https://aws.amazon.com/lambda/"],
    ["Amazon DynamoDB","NoSQL database","database","Store a caption, author and image key for each photo. Look up an item by its primary key without scanning the gallery.","https://aws.amazon.com/dynamodb/"],
    ["Amazon EC2","Virtual servers","server","Run a custom image editor on a virtual machine when you need operating system access and control over installed software.","https://aws.amazon.com/ec2/"]
  ];
  const cards = services.map(([name,type,icon,detail,url],i)=>{
    const card=document.createElement("button");
    card.innerHTML='<i data-lucide="'+icon+'"></i><strong>'+name+'</strong><span>'+type+'</span>';
    card.onclick=()=>{
      cards.forEach(c=>c.setAttribute("aria-pressed",String(c===card)));
      get("service-detail").innerHTML='<h3>'+name+'</h3><p>'+detail+'</p><a href="'+url+'" target="_blank" rel="noopener">Explore '+name+' ↗</a>';
    };
    card.onpointermove=e=>{
      if(e.pointerType==="touch" || !document.body.classList.contains("running")) return;
      const r=card.getBoundingClientRect();
      card.style.setProperty("--rx", (0.5-(e.clientY-r.top)/r.height)*14+"deg");
      card.style.setProperty("--ry", ((e.clientX-r.left)/r.width-0.5)*14+"deg");
    };
    card.onpointerleave=()=>card.removeAttribute("style");
    get("services").append(card);
    return card;
  });
  cards[0].click();
  window.lucide?.createIcons();
  const questions=[
    ["Which service should resize a photo automatically after an upload without managing a server?",1,"Lambda runs a function in response to an S3 upload event."],
    ["Where would you keep the original image files as objects in a bucket?",0,"S3 stores files as objects addressed by a bucket name and key."],
    ["Your editor needs root access to a Linux virtual machine. Which service fits?",3,"EC2 gives you control of the guest operating system."],
    ["Which managed NoSQL database can retrieve a caption by photo ID?",2,"DynamoDB can read an item directly using its primary key."],
    ["The gallery needs to retain older versions of an image under the same object key. Where do you enable versioning?",0,"S3 Versioning keeps multiple versions of an object in a bucket."]
  ];
  let index=0, score=0, locked=false;
  const next=get("advance"), choices=get("choices"), title=get("question");

  const bar=document.querySelector("#learn progress");
  const retry=document.createElement("button");
  retry.className="btn btn-primary";
  retry.hidden=true;
  next.before(retry);
  const record=document.createElement("small");
  record.className="quiz-record";
  next.after(record);
  let round=questions, missed=[], best=null;
  try {
    const value=localStorage.getItem("puo.quiz.best");
    if(/^[0-5]$/.test(value))best=Number(value);
  } catch {}
  function labels(){
    const ms=document.documentElement.lang==="ms";
    const practice=round!==questions, total=round.length, done=index===total;
    get("step").textContent=done?(ms?"SELESAI":"COMPLETE"):
      (practice?(ms?"LATIHAN":"PRACTICE"):(ms?"SOALAN":"QUESTION"))+" "+(index+1)+" / "+total;
    get("points").textContent=score+" / "+total+(ms?" betul":" correct");
    record.textContent=best===null?"":(ms?"Markah terbaik kuiz penuh":"Best full quiz score")+" · "+best+" / 5";
    retry.textContent=(ms?"Ulang soalan salah":"Retry missed questions")+" ("+missed.length+")";
    if(done){
      title.textContent=ms?"Markah anda "+score+" daripada "+total+".":"You scored "+score+" out of "+total+".";
      get("feedback").textContent=missed.length?
        (ms?"Ulang soalan yang terlepas atau cuba kuiz penuh.":"Focus on the questions you missed or try the full quiz again."):
        practice?(ms?"Latihan selesai. Jawab semua lima soalan dengan betul dalam kuiz penuh untuk lencana.":"Practice complete. Score 5/5 in the full quiz for the badge."):
        (ms?"Syabas! Semua padanan anda betul.":"Perfect! You matched every task to its service.");
    }
    next.textContent=done?(ms?"Ulang kuiz penuh":"Restart full quiz"):index===total-1?"See results":"Next question";
  }
  document.addEventListener("chapter-language",labels);
  function render(){
    locked=false;
    choices.replaceChildren();
    get("feedback").textContent="";
    next.hidden=index!==round.length;
    retry.hidden=next.hidden||!missed.length;
    labels();
    if(index===round.length)return;
    const [prompt,answer,reason]=round[index];
    title.textContent=prompt;
    services.forEach(([name],i)=>{
      const option=document.createElement("button");
      option.textContent=name;
      option.onclick=()=>{
        if(locked)return;
        locked=true;
        if(i===answer) score++;
        else missed.push(round[index]);
        if(round===questions && index===questions.length-1 && (best===null || score>best)){
          best=score;
          try{localStorage.setItem("puo.quiz.best",String(best))}catch{}
        }
        if(round===questions && score===questions.length)document.dispatchEvent(new Event("perfect-quiz"));
        for(const b of choices.children)b.disabled=true;
        choices.children[answer].className="correct";
        if(i!==answer)option.className="wrong";
        get("feedback").textContent=(i===answer?"Correct! ":"Answer: "+services[answer][0]+". ")+reason;
        labels();
        document.querySelector("#learn progress").value=index+1;
        next.hidden=false;
        next.focus({preventScroll:true});
      };
      choices.append(option);
    });
  }
  function advance(newRound){
    if(newRound){
      round=newRound;
      missed=[];
      index=score=0;
      bar.max=round.length;
      bar.value=0;
    }else index++;
    render();
    title.focus({preventScroll:true});
    if(matchMedia("(max-width:820px)").matches) title.scrollIntoView({block:"center",behavior:"instant"});
  }
  retry.onclick=()=>advance(missed);
  next.onclick=()=>advance(index===round.length?questions:null);
  render();
})();

// Reserve space for the floating controls while the lesson occupies the viewport.
document.addEventListener("DOMContentLoaded",()=>{
  const lab=document.querySelector("#learn");
  const row=document.createElement("div");
  row.className="lab-controls";
  lab.querySelector(":scope > .container").prepend(row);
  const controls=document.querySelectorAll(".theme-toggle,.motion-switch");
  new IntersectionObserver(([entry])=>{
    const target=entry.isIntersecting?row:document.body;
    controls.forEach(control=>target.append(control));
  },{rootMargin:"-65px 0px 0px"}).observe(lab);
});
