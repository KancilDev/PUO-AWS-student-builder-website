(() => {
  const canvas=document.getElementById("orbital-battle");
  const c=canvas.getContext("2d");
  if(!c)return;
  const cyan="#68faff",amber="#ff9945";
  const paths=new Map();
  let w,h,frame,visible=false,last=0,t=1.1;
  function panel(d,fill){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    c.fillStyle=fill;
    c.fill(paths.get(d));
    c.strokeStyle="#0b1522";
    c.lineWidth=1.3;
    c.stroke(paths.get(d));
  }
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,"#fffbd9");g.addColorStop(.18,color);g.addColorStop(1,color+"00");
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function ship({x,y,size,dir,angle},escort=false){
    c.save();
    c.translate(x,y);c.rotate(angle);c.scale(size*dir,size);
    const light=dir===1?cyan:amber;
    const metal=dir===1?"#9fbac7":"#c49368";
    const trail=c.createLinearGradient(-174,0,-74,0);
    trail.addColorStop(0,light+"00");trail.addColorStop(1,light);
    c.fillStyle=trail;
    for(const dy of [-9,7])c.fillRect(-174,dy,100,3);
    panel("M-73 -10 L-109 -42 -33 -26 12 -6 -12 14 -114 35 -69 4Z",metal);
    panel("M-68 -8 L-98 -36 -43 -23 -17 -10 -86 24Z","#243343");
    panel("M-85 -17 L-38 -18 -16 -12 62 -7 106 1 70 10 -12 17 -65 14 -85 9Z","#233044");
    panel("M-85 -17 L-38 -18 -16 -12 62 -7 106 1 16 3 -61 -2Z",metal);
    panel("M-71 5 L29 5 64 10 -15 18 -64 14Z","#536474");
    panel("M-79 13 L-103 37 -10 20 21 7 -44 7Z",metal);
    panel("M-88 32 L-58 15 -8 11 -28 20Z","#384455");
    if(!escort){
      panel("M-51 -16 L-48 -29 -31 -29 -26 -21 -5 -18 7 -10Z",metal);
      panel("M-48 -25 L-29 -25 -25 -20 -49 -21Z",light);
      panel("M-42 -29 L-41 -44 -38 -29Z","#ffda91");
      panel("M13 -10 L24 -15 37 -14 46 -7Z","#dda965");
      c.fillStyle="#ffd59a";c.fillRect(35,-13,23,1);
    }
    panel("M-83 -13 L-41 -12 7 -4 -51 1 -86 -3Z","#384457");
    c.fillStyle=light;
    for(let i=0;i<16;i++)c.fillRect(-42+i*7,2,4,1.6);
    c.fillStyle="#ffe4a6";
    for(let i=0;i<9;i++)c.fillRect(-65+i*6,-10+i*.54,3,1);
    for(const dy of [-8,8])glow(-84,dy,12+2*Math.sin(14*t),light);
    c.restore();
  }
  function draw(){
    c.clearRect(0,0,w,h);
    const scale=Math.min(w/665,h/280);
    const fleet=[1,-1].map((dir,i)=>({
      x:w*(i?.78:.21)+scale*24*Math.sin(.58*t+3*i),
      y:h*((i?.21:.39)+.038*Math.sin(t+i)),
      dir,size:scale*(i?.86:1),angle:i?-.12:-.17
    }));
    for(const a of fleet){
      ship({...a,x:a.x+.10*w*a.dir,y:a.y-.115*h,size:a.size*.32},true);
      ship(a);
    }
    for(let i=0;i<4;i++){
      const dir=i%2?1:-1;
      const f=(t*.106+i*.27)%1;
      ship({x:w*(dir>0?f:1-f),y:h*(.48+.08*Math.sin(f*7+i)),size:scale*.21,dir,angle:.21*Math.cos(f*7+i)*dir},true);
    }
    for(const [i,a] of fleet.entries()){
      const b=fleet[1-i], color=i?amber:cyan;
      const phase=(t+i*1.56)%3.12;
      const x=a.x+78*a.dir*a.size,y=a.y-10*a.dir*a.size;
      const dx=b.x-53*a.dir*b.size-x,dy=b.y-y;
      for(const delay of [0,.19]){
        const f=(phase-delay)/.7;
        if(f<0||f>1.5)continue;
        if(f<1){
          c.beginPath();c.moveTo(x+dx*Math.max(0,f-.15),y+dy*Math.max(0,f-.15));
          c.lineTo(x+dx*f,y+dy*f);c.strokeStyle=color;c.lineWidth=1.8;
          c.shadowColor=color;c.shadowBlur=7;c.stroke();c.shadowBlur=0;
        }else{
          const p=(f-1)*2;
          c.globalAlpha=1-p;
          glow(x+dx,y+dy,scale*(12+35*p),amber);
          c.fillStyle="#ffdb8d";
          for(let j=0;j<15;j++){
            const r=scale*p*(25+j*3);
            c.fillRect(x+dx+r*Math.cos(j*9),y+dy+r*Math.sin(j*9)+p*p*9,2,2);
          }
          c.globalAlpha=1;
        }
      }
    }
  }
  function tick(now){
    if(now-last>=33){t+=Math.min(70,now-last)/1000;last=now;draw()}
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(visible&&!document.hidden&&document.body.classList.contains("running"))frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(()=>{
    const d=Math.min(devicePixelRatio,innerWidth<700 ? 1.25 : 2);
    w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=w*d;canvas.height=h*d;c.scale(d,d);draw();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:["class"]});
  document.addEventListener("visibilitychange",sync);
})();
