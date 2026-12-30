// Audio-reactive chapter marks above the hero headline.
(() => {
  const canvas=document.querySelector(".projection canvas");
  const c=canvas.getContext("2d");
  const marks=canvas.parentElement.querySelector(".signal");
  let average=0, impulse=0;
  let visible=true, time=0, last=0, still=false;
  new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(canvas);
  const tau=Math.PI*2;
  function star(x,y,r,color){
    c.save();
    c.translate(x,y);
    const glow=c.createRadialGradient(0,0,0,0,0,r*2);
    glow.addColorStop(0,color);glow.addColorStop(1,color+"00");
    c.fillStyle=glow;c.fillRect(-2*r,-2*r,4*r,4*r);
    c.fillStyle="#fff6d7";c.beginPath();
    for(let i=0;i<8;i++){
      const size=i%2?r*.14:r;
      c.lineTo(Math.cos(i*tau/8)*size,Math.sin(i*tau/8)*size);
    }
    c.fill();c.restore();
  }
  window.drawProjection=(now,bass,low,mid)=>{
    const run=document.body.classList.contains("running");
    if(!visible || (!run && still))return;
    still=!run;
    // Follow accents above the recent bass level, even in loud passages.
    const dt=Math.min(80,now-last);
    average+=(low-average)*(1-Math.exp(-dt/340));
    impulse=Math.max(impulse*Math.exp(-dt/155),Math.min(1,4*(low-average)));
    const beat=Math.min(1,impulse*.82+low*.18);
    marks.style.setProperty("--beat",beat.toFixed(3));
    marks.style.setProperty("--lift",Math.min(1,beat*.65+mid*.45).toFixed(3));
    if(run)time+=Math.min(80,now-last)/1000;
    last=now;
    c.setTransform(2,0,0,2,360,90);
    c.clearRect(-180,-45,360,90);
    for(const side of [-1,1]){
      c.save();
      c.scale(side,1);
      const g=c.createLinearGradient(99,0,180,0);
      g.addColorStop(0,"#ffd38900");g.addColorStop(.45,"#ffce83");g.addColorStop(1,"#ffce8300");
      c.fillStyle=g;c.fillRect(99,0,81,1);
      star(138+15*Math.sin(time*1.2),0,4+bass*5,side<0?"#66eade":"#ffb950");
      c.restore();
    }
  };
})();
