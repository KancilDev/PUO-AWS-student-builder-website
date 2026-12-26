(() => {
  // Repeat one set at a time so the last frame matches the first.
  for (const grid of document.querySelectorAll(".partner-grid")) {
    const viewport = document.createElement("div");
    const belt = document.createElement("div");
    viewport.className = "partner-window";
    belt.className = "partner-belt";
    grid.replaceWith(viewport);
    viewport.append(belt);
    belt.append(grid);
    for (let n = 0; n < 2; n++) {
      const copy = grid.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      for (const link of copy.querySelectorAll("a")) link.tabIndex = -1;
      belt.append(copy);
    }
  }
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const button = document.createElement("button");
  button.className = "motion-switch";
  document.body.append(button);
  const visible = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle("in-view", entry.isIntersecting);
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
  });
  const layers = new Map();
  const resize = new ResizeObserver(entries => {
    for (const {target} of entries) {
      const {canvas, ctx} = layers.get(target);
      const height = canvas.clientHeight;
      const scale = Math.min(devicePixelRatio, innerWidth<700 ? 1 : 1.5);
      canvas.width = canvas.clientWidth * scale;
      canvas.height = height * scale;
      ctx.scale(scale, scale);
    }
  });
  for (const area of document.querySelectorAll(".site-header, main > section, .site-footer, .partners")) {
    const canvas = document.createElement("canvas");
    canvas.className = "flight";
    canvas.setAttribute("aria-hidden", "true");
    area.prepend(canvas);
    layers.set(area, {canvas, ctx: canvas.getContext("2d"), dark: !area.matches(".section")});
    resize.observe(area);
    observer.observe(area);
  }

  let x = -1000, y = -1000;
  window.addEventListener("pointermove", event => {
    x = event.clientX;
    y = event.clientY;
  }, {passive:true});
  document.documentElement.addEventListener("pointerleave", () => { x = -1000; });

  // A fan of cubic strokes converges and unfurls like engraved silk.
  function paint(area,t) {
    const {canvas,ctx:c}=layers.get(area);
    const dark=document.documentElement.dataset.theme==='dark';
    const {width:w,height:h,top}=canvas.getBoundingClientRect();
    c.clearRect(0,0,w,h);
    const header=h<100;
    const drift=x<0 ? 0 : Math.sin(x/w*Math.PI)*Math.max(0,1-Math.abs(y-top-h/2)/h);
    const gold=dark?'#f4d8a4':'#b6782a';
    for(let i=0;i<(header?1:3);i++){
      const phase=t*.43+i*2.3;
      const a=Math.sin(phase),b=Math.cos(phase*.81);
      const edge=i===1?.08:.91;
      const base=h*(header?.48:edge);
      const amp=Math.min(h*.35,220)*(i===2?.6:1);
      const ink=c.createLinearGradient(0,0,w,0);
      ink.addColorStop(0,gold);
      ink.addColorStop(.23,gold+'33');
      ink.addColorStop(.46,gold+'15');
      ink.addColorStop(.79,gold+'bb');
      ink.addColorStop(1,gold);
      c.strokeStyle=ink;
      const count=header?10:28;
      for(let k=0;k<count;k++){
        const f=k/(count-1)-.5;
        c.lineWidth=k%9===0?1.15:.65;
        c.globalAlpha=(header?.15:dark?.66:.23)*(.72+.27*Math.cos(phase+f*5));
        c.beginPath();
        c.moveTo(-5,base+amp*(a*.58+f*.74));
        c.bezierCurveTo(w*.21,base+amp*(b+f*2),w*.28,base-amp*(a+f*1.6),
          w*.52,base+amp*(a*.35+f*.14));
        c.bezierCurveTo(w*.78,base+amp*(b*1.5+f*2.4+drift*.36),
          w*(.82+f*.16),base-amp*(1.55*b+f*2.6),w+4,base+amp*(a*.55-f*.9));
        c.stroke();
      }
    }
    if(header)return;
    for(let i=0;i<Math.min(108,w/10);i++){
      const px=w*((i*.61803)%1)+6*Math.sin(t*.4+i);
      const py=h*((i*.3971)%1)+8*Math.cos(t*.35+i);
      c.globalAlpha=(dark?.8:.32)*(.55+.45*Math.cos(i+t*1.3));
      c.fillStyle=i%3?gold:'#52cec8';
      const r=(i%9===0?5:1.05)*(1+pulse*pulse);
      c.beginPath();
      for(let j=0;j<8;j++){
        const d=j%2?r*.28:r;
        c.lineTo(px+d*Math.cos(j*Math.PI/4),py+d*Math.sin(j*Math.PI/4));
      }
      c.fill();
    }
    c.globalAlpha=1;
  }
  const spectrum=new Uint8Array(256);
  let pulse=0;
  let enabled, frame, last = 0, elapsed = 0;
  function tick(now) {
    if (now-last >= (innerWidth<700 ? 48 : 32)) {
      elapsed += Math.min(now-last, 70)/1000;
      last = now;
      const analyser=window.chapterAnalyser;
      analyser?.getByteFrequencyData(spectrum);
      pulse+=((analyser?(spectrum[1]+spectrum[3])/510:0)-pulse)*.35;
      visible.forEach(area => paint(area, elapsed));
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    document.body.classList.toggle("running", enabled);
    button.textContent = enabled ? "Ⅱ" : "▶";
    button.title = enabled ? "Pause animation" : "Play animation";
    button.setAttribute("aria-label", button.title);
    if (enabled && !document.hidden) frame = requestAnimationFrame(tick);
    if (!enabled) layers.forEach(({ctx,canvas}) => ctx.clearRect(0,0,canvas.width,canvas.height));
  }
  function reset() {
    enabled = !preference.matches;
    sync();
  }
  button.onclick = () => { enabled = !enabled; sync(); };
  preference.addEventListener("change", reset);
  document.addEventListener("visibilitychange", sync);
  reset();
})();
