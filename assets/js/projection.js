// A transparent celestial dial centred on the globe.
(() => {
  const canvas=document.querySelector(".projection canvas");
  const c=canvas.getContext("2d");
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
  window.drawProjection=(now,bass)=>{
    const run=document.body.classList.contains("running");
    if(!visible || (!run && still))return;
    still=!run;
    if(run)time+=Math.min(80,now-last)/1000;
    last=now;
    c.setTransform(2,0,0,2,360,360);
    c.clearRect(-180,-180,360,360);
    c.globalCompositeOperation="lighter";
    for(const [r,color] of [[131,"#f5c77d99"],[137,"#f2be7044"],[147,"#7ceadb66"]]){
      c.strokeStyle=color;c.lineWidth=.9;c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
    }
    c.strokeStyle="#ffd692aa";
    for(let i=0;i<96;i++){
      c.rotate(tau/96);
      c.beginPath();c.moveTo(0,137);c.lineTo(0,i%8?140:146);c.stroke();
    }
    for(const [r,speed,color] of [[131,.28,"#ffc366"],[147,-.19,"#56ded3"]]){
      const a=time*speed+speed*10;
      for(let i=0;i<48;i++){
        c.globalAlpha=(1-i/48)*.84;
        c.strokeStyle=color;c.lineWidth=1.6;c.beginPath();
        const angle=a-Math.sign(speed)*i*.027;
        c.arc(0,0,r,angle-.014,angle+.014);c.stroke();
      }
      c.globalAlpha=1;
      star(r*Math.cos(a),r*Math.sin(a),7+bass*6,color);
    }
    for(const y of [-77,77]){
      const g=c.createLinearGradient(-90,0,90,0);
      g.addColorStop(0,"#ffcc7700");g.addColorStop(.5,"#ffdd96");g.addColorStop(1,"#ffcc7700");
      c.fillStyle=g;c.fillRect(-90,y,180,1);
      star(0,y,5+2*bass,"#ffbf62");
    }
  };
})();
