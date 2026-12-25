(() => {
  const $=id=>document.getElementById(id);
  const defaults=[
    ["S3","folder","#239d78"],["Lambda","zap","#eb8a27"],["DynamoDB","database","#518fe3"],
    ["EC2","server","#d78630"],["API Gateway","network","#bc68ca"],["CloudFront","globe","#8975ed"]
  ];
  const catalog=window.puoCatalog;
  const groups={
    Compute:["server","#e49530"],Storage:["folder","#2baa82"],Databases:["database","#5895eb"],
    "Machine Learning":["brain","#38b39a"],"Generative AI":["sparkles","#36aeae"],
    "Security, Identity & Compliance":["shield","#ec6577"],Containers:["box","#e39b25"],
    "Networking & Content Delivery":["globe","#a685ed"],Analytics:["chart","#b780ed"],
    "Developer Tools":["code","#699aff"],"Application Integration":["network","#cb74c3"],
    "Internet of Things":["cpu","#37a98f"],"Management & Governance":["settings","#de627c"]
  };
  const services=catalog.map(([name,category],i)=>defaults[i]||[name,...(groups[category]||["cloud","#659ddb"])]);
  function customService(name){
    let n=services.findIndex(s=>s[0]===name);
    if(n<0)n=services.push([name,"cloud","#659ddb"])-1;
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
  const label=i=>services[state.nodes[i]][0]+" ("+(i+1)+")";
  function icon(button,n){
    const [name,glyph,color]=services[n];
    button.style.setProperty("--tone",color);
    button.title=catalog[n]?.[2].join(" / ")||name;
    const text=document.createElement("span");text.textContent=name;
    button.replaceChildren(text);
    if(window.lucide){
      const id=glyph[0].toUpperCase()+glyph.slice(1);
      button.prepend(lucide.createElement(lucide.icons[id]||lucide.icons.Cloud));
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
  function refresh(message){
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
    $("undo").disabled=!history.length;
    $("count").textContent=state.nodes.filter(n=>n!==null).length+" blocks · "+state.edges.length+" connections";
    $("links").replaceChildren(...state.edges.map(([a,b])=>{
      const li=document.createElement("li");li.textContent=label(a)+" → "+label(b);return li;
    }));
    routes();
  }
  function edit(action,msg,remember=true){
    if(remember){
    history.push(structuredClone(state));
    if(history.length>40)history.shift();
    }
    action();selected=null;
    try{localStorage.setItem("puo-diagram-v2",JSON.stringify({...state,version:2,nodes:state.nodes.map(n=>n===null?null:services[n][0])}));}catch{msg+=" Storage unavailable.";}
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
    const previous=history.pop();edit(()=>state=previous,"Last action undone.",false);
  };
  $("remove").onclick=()=>{
    const i=selected.from;
    edit(()=>{state.nodes[i]=null;state.edges=state.edges.filter(edge=>!edge.includes(i));},"Block and its connections removed.");
  };
  refresh(JSON.stringify(state)===JSON.stringify(fullGallery())?overview:"Diagrams only. No AWS resources are created.");
  new ResizeObserver(routes).observe($("board"));
})();
