(() => {
  let pdfReady, busy=false;
  function loadPDF(){
    return pdfReady ||= new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="assets/js/pdf-lib.min.js";
      script.onload=resolve;
      script.onerror=()=>{pdfReady=null;reject(new Error("PDF library unavailable"));};
      document.head.append(script);
    });
  }

  // Use fixed diagram coordinates so a phone produces the same file as a desktop.
  async function render(nodes,edges){
    const filled=nodes.flatMap((name,i)=>name===null?[]:[i]);
    const first=Math.floor(filled[0]/3);
    const rows=Math.floor(filled.at(-1)/3)-first+1;
    const x=i=>186+(i%3)*330, y=i=>190+(Math.floor(i/3)-first)*198;
    const w=1032,h=138+rows*198;
    const scale=Math.min(2,Math.sqrt(15000000/(w*h)),16000/h);
    const canvas=document.createElement("canvas");
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    const c=canvas.getContext("2d");
    c.scale(scale,scale);
    c.fillStyle="#f6f8fb";c.fillRect(0,0,w,h);
    c.fillStyle="#141c2b";c.fillRect(0,0,w,82);
    c.fillStyle="#ffb444";c.fillRect(0,0,8,82);
    c.fillStyle="#fff";c.font="bold 28px Arial";c.fillText("AWS architecture",38,51);
    c.fillStyle="#ffce87";c.font="bold 15px Arial";c.textAlign="right";
    c.fillText("AWS STUDENT BUILDERS   /   PUO",w-38,47);
    c.font="15px Arial";c.fillStyle="#45516a";
    c.fillText(filled.length+" blocks    /    "+edges.length+" connections",w-38,h-22);
    const images=new Map();
    await Promise.all([...new Set(nodes)].map(async name=>{
      const icon=window.puoIcons.get(name);
      if(!icon)return;
      const img=new Image();
      img.src="assets/img/"+icon[0];
      await img.decode();
      images.set(name,img);
    }));
    c.lineJoin="round";
    for(const [a,b] of edges){
      const X=x(a),Y=y(a),U=x(b),V=y(b);
      const dx=Math.sign(U-X),dy=Math.sign(V-Y);
      const rail=X+(a%3===2?-165:165),row=Y+(Y<V?99:-99);
      let points;
      if(!dy && Math.abs(U-X)<=330)points=[[X+dx*126,Y],[U-dx*129,V]];
      else if(!dx && Math.abs(V-Y)<=198)points=[[X,Y+dy*68],[U,V-dy*71]];
      else if(!dy)points=[[X,Y-68],[X,row],[U,row],[U,V-71]];
      else if(!dx)points=[[X,Y],[rail,Y],[rail,V],[U+Math.sign(rail-U)*129,V]];
      else points=[[X,Y],[rail,Y],[rail,V-dy*99],[U,V-dy*99],[U,V-dy*71]];
      c.strokeStyle="#b66a13";c.lineWidth=3;c.beginPath();
      for(const p of points)c.lineTo(...p);
      c.stroke();
      const [u,v]=points.at(-1),[r,s]=points.at(-2);
      c.save();c.translate(u,v);c.rotate(Math.atan2(v-s,u-r));
      c.fillStyle=c.strokeStyle;c.beginPath();c.moveTo(0,0);c.lineTo(-13,-7);c.lineTo(-13,7);c.fill();c.restore();
    }
    c.textAlign="center";
    for(const i of filled){
      const name=nodes[i],img=images.get(name);
      c.fillStyle="white";c.strokeStyle="#c7d0df";c.lineWidth=1.5;
      c.beginPath();c.roundRect(x(i)-126,y(i)-68,252,136,14);c.fill();c.stroke();
      if(img)c.drawImage(img,x(i)-23,y(i)-56,46,46);
      c.fillStyle="#152339";
      let lines=[],size=18;
      do{
        c.font="bold "+size+"px Arial";
        lines=[""];
        for(const word of name.split(/\s+/)){
          const candidate=(lines.at(-1)+" "+word).trim();
          if(c.measureText(candidate).width<=224)lines[lines.length-1]=candidate;
          else{
            if(lines.at(-1))lines.push("");
            for(const ch of word){
              if(c.measureText(lines.at(-1)+ch).width>224)lines.push("");
              lines[lines.length-1]+=ch;
            }
          }
        }
        if(lines.length*(size+3)<=69||size<=10)break;
        size--;
      }while(true);
      lines.forEach((text,j)=>c.fillText(text,x(i),y(i)+(img?32:5)+(j-(lines.length-1)/2)*(size+3),224));
    }
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Image encoding failed"))));
  }
  window.exportDiagram=async(format,nodes,edges)=>{
    if(busy||!nodes.some(Boolean))return;
    busy=true;
    const status=document.getElementById("export-status");
    status.textContent="Preparing "+format.toUpperCase()+"…";
    try{
      let file=await render(nodes,edges);
      if(format==="pdf"){
        await loadPDF();
        const doc=await PDFLib.PDFDocument.create();
        doc.setTitle("AWS architecture | PUO");
        const image=await doc.embedPng(await file.arrayBuffer());
        const {width,height}=image.scaleToFit(842,14000);
        const page=doc.addPage([width,height]);
        page.drawImage(image,{x:0,y:0,width,height});
        file=new Blob([await doc.save()],{type:"application/pdf"});
      }
      const link=document.createElement("a");
      link.href=URL.createObjectURL(file);
      link.download="puo-architecture."+format;
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      status.textContent="Download ready";
    }catch(error){
      console.error(error);
      status.textContent="Export failed. Check your connection and retry.";
    }finally{busy=false;}
  };
})();
