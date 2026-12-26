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
  function render(){
    const done=index===questions.length;
    locked=false;
    get("step").textContent=done?"COMPLETE":"QUESTION "+(index+1)+" / 5";
    get("points").textContent=score+" / 5 correct";
    choices.replaceChildren();
    get("feedback").textContent="";
    next.hidden=!done;
    next.textContent=done?"Try again":index===4?"See results":"Next question";
    if(done){
      title.textContent="You scored "+score+" out of 5.";
      get("feedback").textContent=score===5?"Perfect! You matched every task to its service.":"Review the service cards and try another round.";
      return;
    }
    const [prompt,answer,reason]=questions[index];
    title.textContent=prompt;
    services.forEach(([name],i)=>{
      const option=document.createElement("button");
      option.textContent=name;
      option.onclick=()=>{
        if(locked)return;
        locked=true;
        if(i===answer) score++;
        if(score===questions.length)document.dispatchEvent(new Event("perfect-quiz"));
        for(const b of choices.children)b.disabled=true;
        choices.children[answer].className="correct";
        if(i!==answer)option.className="wrong";
        get("feedback").textContent=(i===answer?"Correct! ":"Answer: "+services[answer][0]+". ")+reason;
        get("points").textContent=score+" / 5 correct";
        document.querySelector("#learn progress").value=index+1;
        next.hidden=false;
        next.focus({preventScroll:true});
      };
      choices.append(option);
    });
  }
  next.onclick=()=>{
    if(index===questions.length){
      index=score=0;
      document.querySelector("#learn progress").value=0;
    }else index++;
    render();
    title.focus({preventScroll:true});
    if(matchMedia("(max-width:820px)").matches) title.scrollIntoView({block:"center",behavior:"instant"});
  };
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
