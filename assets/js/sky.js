// Project a small courier hull around its nose-to-tail axis as it banks.
(() => {
  const scenes = document.querySelectorAll(".sky-scene, .transmission, .honor-art");
  const visible = new Set();
  let frame, last, time = 0;
  const panels = new Map();

  function courier(c, x, y, size, pitch, bank, t) {
    c.save();
    c.translate(x, y);
    c.rotate(pitch);
    c.scale(size, size);
    const project = ([u,v,w]) => [u + v*.28, v*Math.sin(bank) - w*Math.cos(bank)];
    function face(color, ...points) {
      c.beginPath();
      points.forEach(p => c.lineTo(...project(p)));
      c.closePath();
      c.fillStyle = color;
      c.fill();
      c.lineWidth = .9;
      c.strokeStyle = "#162133";
      c.stroke();
    }
    const glow = c.createLinearGradient(-128,0,-24,0);
    glow.addColorStop(0,"#41ceff00");
    glow.addColorStop(.86,"#48dcffbb");
    glow.addColorStop(1,"#ecffff");
    c.fillStyle = glow;
    c.beginPath();
    c.moveTo(-31,-4);
    c.lineTo(-117+9*Math.sin(t*19),0);
    c.lineTo(-31,4);
    c.fill();
    const wing = side => {
      face(side>0?"#c88b50":"#445371", [13,0,1],[-32,side*39,2],[-40,side*37,1],[-24,0,0]);
      face("#243249",[-30,side*35,1],[-38,side*38,1],[-44,side*38,10]);
    };
    wing(-1);
    face("#283449",[49,0,0],[-32,0,-8],[-35,0,5],[0,0,7]);
    face("#ffe1ac",[49,0,0],[-30,0,1],[-34,0,7],[5,0,7]);
    face("#25435b",[19,0,5],[5,0,12],[-7,0,11],[-11,0,6]);
    face("#a4edff",[15,0,6],[4,0,11],[0,0,7]);
    face("#b55032",[-14,0,6],[-35,0,7],[-43,0,20],[-35,0,19]);
    wing(1);
    c.shadowColor="#22dfff";
    c.shadowBlur=9;
    c.fillStyle="#baffff";
    c.fillRect(-36,-4,3,8);
    c.restore();
  }

  // Ambient light follows the setting of each illustrated chapter.
  function atmosphere(c,w,h,chapter) {
    const sparks = chapter==="builder" || chapter==="hall-of-fame";
    const sky = chapter==="team" || chapter==="footer";
    c.save();
    c.globalCompositeOperation="lighter";
    for(let i=0;i<44;i++) {
      const seed=i*1.618;
      const phase=(time*(sparks?.18:.06)+seed)%1;
      const x=w*((seed*.43)%1)+Math.sin(time+seed)*8;
      const y=h*(sky?(seed*.29)% .55:.78-phase*.78);
      c.globalAlpha=(sky?.5+.48*Math.sin(time*1.5+i):Math.sin(phase*Math.PI)*.78);
      c.fillStyle=sparks?"#ffb146":chapter==="contact"?"#ffdf81":"#8ffcff";
      c.fillRect(x,y,i%6===0?2:1,chapter==="builder"?5:2);
    }
    if(chapter==="learn"){
      const y=h*(.35+.32*Math.sin(time*1.35));
      const beam=c.createLinearGradient(w*.45,0,w,0);
      beam.addColorStop(0,"transparent");
      beam.addColorStop(.55,"#57e6ffcc");
      beam.addColorStop(1,"transparent");
      c.fillStyle=beam;
      c.fillRect(0,y,w,1.5);
    }
    if(sky){
      const u=(time/6)%1;
      c.globalAlpha=Math.sin(u*Math.PI);
      const x=w*(.88-u*.68),y=h*(.04+u*.45);
      const tail=c.createLinearGradient(x,y,x+85,y-25);
      tail.addColorStop(0,"#c1fbff");
      tail.addColorStop(1,"transparent");
      c.strokeStyle=tail;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+85,y-25);c.stroke();
    }
    c.restore();
  }

  // Coordinates follow the individual 1024 by 512 illustration windows.
  function honorLights(c,w,h,scene) {
    c.save();
    c.scale(w/1024,h/512);
    c.globalCompositeOperation="lighter";
    function glow(x,y,r,color) {
      const light=c.createRadialGradient(x,y,0,x,y,r);
      light.addColorStop(0,color);
      light.addColorStop(1,color.slice(0,7)+"00");
      c.fillStyle=light;
      c.fillRect(x-r,y-r,2*r,2*r);
    }
    const cyan="#42eaff";
    if(scene==="network"){
      const routes=[[[121,131],[212,212],[392,177],[336,53]],
        [[684,218],[778,220],[930,271],[712,119]],
        [[186,75],[272,88],[392,177],[322,254],[212,212]]];
      routes.forEach((path,i)=>{
        const count=path.length-1;
        const phase=(time*.62+i*.7)%(2*count);
        const p=Math.min(phase,2*count-phase);
        const j=Math.min(count-1,Math.floor(p));
        const [x,y]=path[j], [u,v]=path[j+1];
        const px=x+(u-x)*(p-j),py=y+(v-y)*(p-j);
        c.strokeStyle=cyan;c.lineWidth=3;c.beginPath();
        c.moveTo(x,y);c.lineTo(px,py);c.stroke();
        glow(px,py,29,cyan);glow(px,py,9,"#ffffff");
      });
    } else if(scene==="crystal"){
      glow(766,151,145+48*Math.sin(time*2),"#23bfff80");
      glow(780,301,32+14*Math.sin(time*2),cyan);
      // Project a spinning crystal above the student's palm.
      c.translate(780,150);
      for(let i=0;i<18;i++){
        const phase=(time*.28+i*.618)%1;
        const radius=36+122*Math.sin(Math.PI*phase);
        const x=radius*Math.cos(time*1.4+i*2.4);
        c.globalAlpha=Math.sin(Math.PI*phase);
        glow(x,148-phase*284,9+i%4,cyan);
      }
      c.globalAlpha=1;
      for(let i=0;i<5;i++){
        const theta=time*.93+i*2*Math.PI/5;
        const x=99*Math.cos(theta),y=23*Math.sin(theta);
        c.strokeStyle="rgba(106,235,255,"+(.52+.36*Math.sin(theta))+")";
        c.lineWidth=2.6;
        c.beginPath();c.moveTo(0,-132);c.lineTo(x,y);c.lineTo(0,124);c.stroke();
      }
      c.rotate(-.15);
      c.strokeStyle="#53ecffac";c.lineWidth=2;
      for(let i=0;i<3;i++){
        const a=time*1.6+i*2*Math.PI/3;
        c.beginPath();c.ellipse(0,0,166,42,0,a-.74,a);c.stroke();
        glow(166*Math.cos(a),42*Math.sin(a),19,cyan);
      }
    } else {
      c.translate(650,220);
      glow(0,0,47+13*Math.sin(time*5),cyan);
      for(let i=0;i<28;i++){
        const t=(time*1.15+i*.618)%1;
        const angle=i*2.4, speed=72+i%7*19;
        const x=Math.cos(angle)*speed,y=Math.sin(angle)*speed-42;
        c.globalAlpha=(1-t)**2;
        c.strokeStyle=i%3?"#ffb849":cyan;c.lineWidth=3;
        c.beginPath();c.moveTo(x*t,y*t+175*t*t);
        const end=t+.065;
        c.lineTo(x*end,y*end+175*end*end);c.stroke();
      }
    }
    c.restore();
  }

  function draw(panel) {
    const {c,w,h,orbit} = panel;
    panel.offset += (panel.target-panel.offset)*.08;
    c.clearRect(0,0,w,h);
    if (panel.honor) return honorLights(c,w,h,panel.honor);
    if (panel.chapter) return atmosphere(c,w,h,panel.chapter);
    if (orbit) {
      for(let i=0;i<65;i++) {
        c.fillStyle = "rgba(216,245,255,"+(.5+.48*Math.sin(time*2+i))+")";
        c.fillRect(w*((i*.618)%1),h*((i*.389)%1),1.6,1.6);
      }
    }
    for(const [delay,depth] of [[.35,.32],[.13,.47],[0,1]]) {
      const u = (time/(orbit?17:13) + (orbit?.7:.53) - delay + 1)%1;
      const angle = u*5+depth;
      const x = (u*1.45-.2)*w;
      const y = h*(.40+.12*Math.sin(angle)+panel.offset+(1-depth)*.12);
      const pitch = Math.atan2(.6*h*Math.cos(angle),w*1.45);
      courier(c,x,y,Math.min(1.45,w/780+.18)*depth,pitch,.48+.34*Math.sin(angle*1.6),time);
    }
  }

  function tick(now) {
    time += Math.min(60,now-last)/1000;
    last=now;
    visible.forEach(draw);
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (visible.size && !document.hidden && document.body.classList.contains("running")) {
      last=performance.now();
      frame=requestAnimationFrame(tick);
    }
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      const panel=panels.get(entry.target);
      if(entry.isIntersecting) visible.add(panel);
      else visible.delete(panel);
    }
    sync();
  });
  const resize=new ResizeObserver(entries=>{
    for(const {target,contentRect:{width:w,height:h}} of entries) {
      const panel=panels.get(target);
      const dpr=Math.min(devicePixelRatio,innerWidth<700 ? 1.25 : 2);
      panel.w=w; panel.h=h;
      panel.c.canvas.width=w*dpr;
      panel.c.canvas.height=h*dpr;
      panel.c.setTransform(dpr,0,0,dpr,0,0);
      draw(panel);
    }
  });
  for (const scene of scenes) {
    const canvas=scene.querySelector("canvas") || document.createElement("canvas");
    canvas.setAttribute("aria-hidden","true");
    if(!canvas.parentNode) scene.append(canvas);
    const panel={c:canvas.getContext("2d"),orbit:!!scene.closest("#events"),offset:0,target:0,w:0,h:0};
    if(scene.classList.contains("panorama")) {
      panel.chapter=scene.closest("section")?.id || "footer";
    }
    panel.honor=['network','crystal','tower'].find(name=>scene.classList.contains(name));
    panels.set(scene,panel);
    scene.addEventListener("pointermove",e=>{
      panel.target=((e.clientY-scene.getBoundingClientRect().top)/scene.clientHeight-.5)*.25;
    });
    scene.addEventListener("pointerleave",()=>panel.target=0);
    resize.observe(scene);
    observer.observe(scene);
  }
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:["class"]});
  document.addEventListener("visibilitychange",sync);
})();
