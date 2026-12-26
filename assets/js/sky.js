// Project a small courier hull around its nose-to-tail axis as it banks.
(() => {
  const scenes = document.querySelectorAll(".sky-scene");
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

  function draw(panel) {
    const {c,w,h,orbit} = panel;
    panel.offset += (panel.target-panel.offset)*.08;
    c.clearRect(0,0,w,h);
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
      const dpr=Math.min(devicePixelRatio,2);
      panel.w=w; panel.h=h;
      panel.c.canvas.width=w*dpr;
      panel.c.canvas.height=h*dpr;
      panel.c.setTransform(dpr,0,0,dpr,0,0);
      draw(panel);
    }
  });
  for (const scene of scenes) {
    const panel={c:scene.querySelector("canvas").getContext("2d"),orbit:!!scene.closest("#events"),offset:0,target:0,w:0,h:0};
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
