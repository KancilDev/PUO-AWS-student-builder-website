(() => {
  const $=id=>document.getElementById(id);
  const catalog=window.puoCatalog;
  const services=catalog.map(([name])=>[name]);
  function customService(name){
    let n=services.findIndex(s=>s[0]===name);
    if(n<0)n=services.push([name])-1;
    return n;
  }
  const example=()=>({nodes:[0,1,2,null,null,null,null,null,null],edges:[[0,1],[1,2]]});
  const fullGallery=()=>({
    nodes:[0,1,2,5,4,3,null,null,null],
    edges:[[0,1],[1,2],[3,0],[3,4],[4,5],[5,2]]
  });
  const overview="CloudFront serves S3 photos and routes API requests through API Gateway to EC2. Lambda writes photo details to DynamoDB for EC2 to read.";
  const key="puo-diagram-v1";
  let state=fullGallery(), selected=null, drag;
  try{
    const saved=JSON.parse(localStorage.getItem("puo-diagram-v2")||localStorage.getItem(key));
    if(saved?.version===2) saved.nodes=saved.nodes.map(n=>typeof n==="string"?customService(n):null);
    const valid=i=>Number.isInteger(i)&&i>=0&&i<saved.nodes.length&&saved.nodes[i]!=null;
    if(saved?.nodes.length>=9 && saved.nodes.length%3===0 && saved.nodes.every(n=>n===null||Number.isInteger(n)&&services[n])
      && Array.isArray(saved.edges)&&saved.edges.every(([a,b])=>valid(a)&&valid(b)&&a!==b))state=saved;
  }catch{}
  const history=[], slots=[], tools=[];
  // Portable diagrams use service names so catalog reordering cannot change a saved block.
  const projectName=$("project-name"), savedProjects=$("saved-projects");
  const prefix="puo-project:";
  const report=message=>{ $("project-status").textContent=message; };
  const snapshot=()=>({
    version:2, name:projectName.value.trim()||"My architecture",
    nodes:state.nodes.map(n=>n===null?null:services[n][0]), edges:state.edges
  });
  function restore(data){
    const {version,nodes,edges,name}=data||{};
    const fail=()=>{throw new Error("Invalid diagram");};
    if(version!==2 || !Array.isArray(nodes)||nodes.length<9||nodes.length%3||
      nodes.length>3000||!Array.isArray(edges)||edges.length>20000)fail();
    if(name!==undefined&&(typeof name!=="string"||name.length>80))fail();
    for(const n of nodes){
      if(n!==null&&(typeof n!=="string"||!n.trim()||n.length>160||/[\x00-\x1f]/.test(n)))fail();
    }
    const pairs=new Set();
    for(const edge of edges){
      if(!Array.isArray(edge)||edge.length!==2||!edge.every(i=>Number.isInteger(i)&&i>=0&&i<nodes.length&&nodes[i]!==null))fail();
      const [a,b]=edge, id=Math.min(a,b)+":"+Math.max(a,b);
      if(a===b||pairs.has(id))fail();
      pairs.add(id);
    }
    const loaded={nodes:nodes.map(n=>n===null?null:customService(n)),edges};
    edit(()=>{state=loaded;projectName.value=name?.trim()||"Imported diagram";},"Diagram loaded. Undo restores the previous diagram.");
    report("Loaded "+projectName.value+". You can edit it now.");
  }
  function listProjects(pick=savedProjects.value){
    let names=[];
    try{
      names=Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length)).sort();
    }catch{report("Browser storage unavailable. Use JSON files instead.");}
    savedProjects.replaceChildren(...names.map(n=>new Option(n,n)));
    if(!names.length)savedProjects.add(new Option("No saved diagrams",""));
    if(names.includes(pick))savedProjects.value=pick;
    savedProjects.disabled=$("load-project").disabled=!names.length;
  }
  $("save-project").onclick=()=>{
    const data=snapshot();
    try{
      const key=prefix+data.name;
      if(localStorage.getItem(key)!==null&&!confirm("Replace the saved diagram “"+data.name+"”?"))return;
      localStorage.setItem(key,JSON.stringify(data));
      projectName.value=data.name;
      listProjects(data.name);
      report("Saved "+data.name+" in this browser.");
    }catch{report("Could not save here. Use Export JSON to keep your work.");}
  };
  $("load-project").onclick=()=>{
    try{restore(JSON.parse(localStorage.getItem(prefix+savedProjects.value)));}
    catch{report("Could not load this saved diagram. Your current diagram is unchanged.");}
  };
  $("export-json").onclick=()=>{
    const data=snapshot();
    const file=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
    const link=document.createElement("a");
    link.href=URL.createObjectURL(file);
    link.download=data.name.replace(/[^a-z0-9_-]+/gi,"-")+".json";
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    report("JSON download requested. Use Import JSON to reopen it.");
  };
  $("import-json").onclick=()=>$("json-file").click();
  $("json-file").onchange=async e=>{
    const file=e.target.files[0];
    if(!file)return;
    e.target.value="";
    if(file.size>4000000)return report("Choose a diagram JSON file under 4 MB.");
    try{restore(JSON.parse(await file.text()));}
    catch{report("Invalid diagram JSON. Your current diagram is unchanged.");}
  };
  listProjects();
  projectName.value=typeof state.name==="string"?state.name:"";
  window.addEventListener("storage",()=>listProjects());

  const label=i=>services[state.nodes[i]][0]+" ("+(i+1)+")";
  function icon(button,n){
    const [name]=services[n];
    const entry=window.puoIcons.get(name);
    const text=document.createElement("span");
    text.textContent=name;
    button.replaceChildren(text);
    button.title=catalog[n]?.[2].join(" / ")||name;
    if(!entry) return; // A user-defined block has no AWS identity.
    const [file,kind,subject]=entry;
    const img=new Image(32,32);
    img.alt="";
    img.draggable=false;
    img.className="aws-icon "+kind;
    if(button.parentElement!==$("board") && !button.classList.contains("drag-copy"))img.loading="lazy";
    img.src="assets/img/"+file;
    button.prepend(img);
    if(kind==="parent"||kind==="category"){
      button.title+=" · AWS "+(kind==="parent"?"parent service":"category")+" icon: "+subject;
    }
  }
  function routes(){
    const svg=$("routes");
    svg.innerHTML='<defs><marker id="tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><polygon fill="#c58426" points="0,0 10,5 0,10"/></marker></defs>';
    const box=svg.getBoundingClientRect();
    for(const [a,b] of state.edges){
      const r=slots[a].getBoundingClientRect(),s=slots[b].getBoundingClientRect();
      const dx=s.left-r.left,dy=s.top-r.top;
      const x=r.left-box.left+r.width/2,y=r.top-box.top+r.height/2;
      const margin=Math.min((r.width/2+2)/Math.abs(dx),(r.height/2+2)/Math.abs(dy));
      const path=document.createElementNS(svg.namespaceURI,"path");
      let d="M "+(x+dx*margin)+" "+(y+dy*margin)+" L "+(x+dx*(1-margin))+" "+(y+dy*(1-margin));
      // Route longer connections along the rails between slots.
      if(Math.abs(a%3-b%3)===2 || Math.abs(Math.floor(a/3)-Math.floor(b/3))>=2){
        const gap=(slots[1].offsetLeft-slots[0].offsetLeft-r.width)/2;
        const rail=x+(a%3===2?-1:1)*(r.width/2+gap);
        const row=y+(a>=6?-1:1)*(r.height/2+14);
        if(!dx)d="M "+(x+Math.sign(rail-x)*r.width/2)+" "+y+" H "+rail+" V "+(y+dy)+" H "+(x+Math.sign(rail-x)*(r.width/2+2));
        else if(!dy)d="M "+x+" "+(y+Math.sign(row-y)*40)+" V "+row+" H "+(x+dx)+" V "+(y+Math.sign(row-y)*42);
        else {
          const endY=y+dy-Math.sign(dy)*(r.height/2+14);
          d="M "+(x+Math.sign(rail-x)*r.width/2)+" "+y+" H "+rail+" V "+endY+" H "+(x+dx)+" V "+(y+dy-Math.sign(dy)*42);
        }
      }
      path.setAttribute("d",d);path.setAttribute("marker-end","url(#tip)");
      svg.append(path);
    }
  }
  const simulate=$("simulate"), trace=$("trace"), svg=$("routes");
  let frame=null;
  function resetTrace(message){
    cancelAnimationFrame(frame);
    frame=null;
    svg.querySelector("circle")?.remove();
    slots.forEach(s=>s.classList.remove("tracing"));
    simulate.textContent="Simulate traffic";
    simulate.disabled=!state.edges.length;
    trace.textContent=message || (simulate.disabled ? "Connect two blocks to begin." : "Select a starting block or trace all connections.");
  }
  simulate.onclick=()=>{
    if(frame!==null)return resetTrace("Simulation stopped.");
    // Expand each source once, including cycles and separate components.
    const incoming=new Set(state.edges.map(e=>e[1]));
    const sources=state.edges.map(e=>e[0]);
    const starts=selected?.from!=null?[selected.from]:sources.filter(i=>!incoming.has(i)).concat(sources);
    const seen=new Set(), steps=[];
    for(const start of starts){
      const queue=[start];
      for(const node of queue){
        if(seen.has(node))continue;
        seen.add(node);
        state.edges.forEach(([a,b],index)=>{
          if(a===node){steps.push(index);queue.push(b);}
        });
      }
    }
    if(!steps.length)return resetTrace("No outgoing arrows from this block.");
    const dot=document.createElementNS(svg.namespaceURI,"circle");
    dot.setAttribute("r",4);
    dot.setAttribute("fill","#45edda");
    let step=0, began=performance.now();
    function tick(now){
      const index=steps[step], [a,b]=state.edges[index];
      const progress=Math.min(1,Math.max(0,(now-began)/1150));
      if(!slots[a].classList.contains("tracing")){
        slots[a].classList.add("tracing");
        slots[b].classList.add("tracing");
        trace.textContent=(step+1)+" / "+steps.length+" · "+label(a)+" → "+label(b);
      }
      if(document.body.classList.contains("running")){
        const path=svg.children[index+1]; // First child holds the arrow marker.
        const point=path.getPointAtLength(path.getTotalLength()*progress);
        if(!dot.isConnected)svg.append(dot);
        dot.setAttribute("cx",point.x);
        dot.setAttribute("cy",point.y);
      }else dot.remove();
      if(progress===1){
        slots[a].classList.remove("tracing");
        slots[b].classList.remove("tracing");
        if(++step===steps.length){
          const traced=steps.map(i=>state.edges[i]);
          const service=i=>services[state.nodes[i]][0];
          const path=traced.some(([a,b])=>service(a)==="S3" && service(b)==="Lambda" &&
            traced.some(([from,to])=>from===b && service(to)==="DynamoDB"));
          $("challenge-result").textContent=path?"Challenge complete · Upload traced.":"Check the direction of both arrows and try again.";
          if(step===state.edges.length && step>=2)document.dispatchEvent(new CustomEvent("project-traced",{detail:JSON.stringify([state.nodes.map(n=>n===null?null:services[n][0]),state.edges])}));
          return resetTrace("Complete · "+step+" of "+state.edges.length+" connections traced.");
        }
        began=now;
      }
      frame=requestAnimationFrame(tick);
    }
    simulate.textContent="Stop simulation";
    frame=requestAnimationFrame(tick);
  };

  function refresh(message){
    $("challenge-result").textContent="";
    resetTrace();
    $("hint").textContent=message;
    tools.forEach((t,n)=>t.setAttribute("aria-pressed",String(selected?.type===n)));
    while(slots.length>state.nodes.length)slots.pop().remove();
    while(slots.length<state.nodes.length)addSlot(slots.length);
    slots.forEach((slot,i)=>{
      const empty=state.nodes[i]===null;
      slot.className=empty?"empty":"";
      if(empty){slot.textContent="+";slot.removeAttribute("title");}
      else icon(slot,state.nodes[i]);
      slot.setAttribute("aria-pressed",String(selected?.from===i));
      slot.setAttribute("aria-label",empty?"Empty slot "+(i+1):label(i));
    });
    $("remove").disabled=selected?.from==null;
    $("export-png").disabled=$("export-pdf").disabled=state.nodes.every(n=>n===null);
    $("undo").disabled=!history.length;
    $("count").textContent=state.nodes.filter(n=>n!==null).length+" blocks · "+state.edges.length+" connections";
    $("links").replaceChildren(...state.edges.map(([a,b])=>{
      const li=document.createElement("li");li.textContent=label(a)+" → "+label(b);return li;
    }));
    routes();
  }
  function edit(action,msg,remember=true){
    if(remember){
    history.push({diagram:structuredClone(state),title:projectName.value});
    if(history.length>40)history.shift();
    }
    report("");action();selected=null;
    try{localStorage.setItem("puo-diagram-v2",JSON.stringify(snapshot()));}catch{msg+=" Storage unavailable.";}
    refresh(msg);
  }
  function place(i){
    const n=state.nodes[i];
    if(!selected){
      if(n===null)return refresh("Choose a service first.");
      selected={from:i};return refresh("Choose a destination to connect, or an empty slot to move.");
    }
    const {type,from}=selected;
    if(type!=null){
      if(n!==null)return refresh("Choose an empty slot or remove a block first.");
      return edit(()=>state.nodes[i]=type,"Added "+services[type][0]+".");
    }
    if(from===i){selected=null;return refresh("Selection cleared.");}
    if(n===null)return edit(()=>{
      state.nodes[i]=state.nodes[from];state.nodes[from]=null;
      state.edges=state.edges.map(pair=>pair.map(v=>v===from?i:v));
    },"Block moved.");
    const exists=state.edges.some(([a,b])=>a===from&&b===i);
    edit(()=>{
      state.edges=state.edges.filter(([a,b])=>!(a===from&&b===i||a===i&&b===from));
      if(!exists)state.edges.push([from,i]);
    },exists?"Connection removed.":"Connected "+label(from)+" → "+label(i)+".");
  }
  function bind(el,item){
    let suppress=false;
    el.onclick=e=>{
      if(suppress&&e.detail)return;
      if(item.from!=null)return place(item.from);
      selected=selected?.type===item.type?null:item;
      refresh(selected?"Select an empty slot.":"Selection cleared.");
    };
    el.onpointerdown=e=>{
      suppress=false;
      if(!e.isPrimary||e.button!==0||item.from!=null&&state.nodes[item.from]===null)return;
      el.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY};
    };
    const target=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest("#board button");
    el.onpointermove=e=>{
      if(!drag||!el.hasPointerCapture(e.pointerId))return;
      if(!drag.copy){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
        suppress=true;
        drag.copy=document.createElement("div");drag.copy.className="drag-copy";
        icon(drag.copy,item.type??state.nodes[item.from]);document.body.append(drag.copy);
      }
      drag.copy.style.left=e.clientX+"px";drag.copy.style.top=e.clientY+"px";
      slots.forEach(b=>b.classList.toggle("target",b===target(e)));
    };
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
      if(!drag)return;
      const copy=drag.copy;drag=null;
      if(!copy)return;
      copy.remove();slots.forEach(b=>b.classList.remove("target"));
      const dest=slots.indexOf(target(e));
      if(e.type==="pointerup"&&dest>=0){selected=item;place(dest);}
    };
  }
  services.forEach((_,type)=>{
    const b=document.createElement("button");icon(b,type);bind(b,{type});tools.push(b);$("palette").append(b);
  });
  const search=$("find-service"), category=$("category");
  for(const group of [...new Set(catalog.map(row=>row[1]))].sort())category.add(new Option(group,group));
  const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,"");
  const names=catalog.map(([name,group,aliases])=>[name,...aliases].map(normalize));
  function filter(){
    const q=normalize(search.value.trim().replace(/^(aws|amazon)\s+/i,""));
    let count=0;
    tools.forEach((button,i)=>{
      const show=(!category.value||category.value===catalog[i][1])&&names[i].some(n=>n.includes(q));
      button.hidden=!show;
      if(show)count++;
    });
    $("matches").textContent=count+" of "+catalog.length+" entries";
    $("palette").scrollTop=0;
    $("custom").hidden=!!count||!q;
    $("custom").textContent="Use custom block: "+search.value.trim();
    selected=null;
    refresh(count?"Select or drag a service.":"No match. Reset filters or enter a custom service name.");
  }
  search.maxLength=80;
  search.oninput=category.onchange=filter;
  $("reset-filter").onclick=()=>{search.value=category.value="";filter();search.focus();};
  $("custom").onclick=()=>{
    selected={type:customService(search.value.trim())};
    refresh("Select an empty slot for "+search.value.trim()+".");
  };
  $("matches").textContent=catalog.length+" entries";
  $("add-row").onclick=()=>edit(()=>state.nodes.push(null,null,null),"Added three slots.");
  function addSlot(from){
    const b=document.createElement("button");bind(b,{from});slots.push(b);$("board").append(b);
  }
  $("full-gallery").onclick=()=>edit(()=>state=fullGallery(),overview);
  $("sample").onclick=()=>edit(()=>state=example(),"S3 triggers Lambda, which writes photo details to DynamoDB.");
  $("clear").onclick=()=>edit(()=>state={nodes:Array(9).fill(null),edges:[]},"Grid cleared. Choose a service.");
  $("undo").onclick=()=>{
    if(!history.length)return;
    const previous=history.pop();edit(()=>{state=previous.diagram;projectName.value=previous.title;},"Last action undone.",false);
  };
  $("remove").onclick=()=>{
    const i=selected.from;
    edit(()=>{state.nodes[i]=null;state.edges=state.edges.filter(edge=>!edge.includes(i));},"Block and its connections removed.");
  };
  refresh(JSON.stringify(state)===JSON.stringify(fullGallery())?overview:"Diagrams only. No AWS resources are created.");
  for(const format of ["png","pdf"]){
    $("export-"+format).onclick=()=>window.exportDiagram(format,
      state.nodes.map(n=>n===null?null:services[n][0]),structuredClone(state.edges));
  }
  new ResizeObserver(routes).observe($("board"));
})();
