// Project the orbital tracks onto a tilted plane under the chapter marks.
(() => {
  const canvas=document.querySelector(".projection canvas");
  const c=canvas.getContext("2d");
  let visible=true, time=0, last=0, still=false;
  new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(canvas);
  const tau=Math.PI*2;
  function halo(x,y,w,h,color){
    c.save();
    c.translate(x,y); c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,"#009cff00");
    c.fillStyle=g;c.fillRect(-1,-1,2,2);
    c.restore();
  }
  window.drawProjection=(now,bass)=>{
    const run=document.body.classList.contains("running");
    if(!visible || (!run && still))return;
    still=!run;
    if(run)time+=Math.min(70,now-last)/1000;
    last=now;
    c.setTransform(2,0,0,2,420,300);
    c.clearRect(-210,-150,420,210);
    c.globalCompositeOperation="lighter";
    halo(0,-45,175,104,"#008cd74a");
    halo(0,0,205,32,"#007adc77");
    const beam=c.createLinearGradient(0,0,0,-123);
    beam.addColorStop(0,"#8dffffed");beam.addColorStop(.25,"#21bfff44");beam.addColorStop(1,"#008cff00");
    c.strokeStyle=beam;
    for(let i=-100;i<=100;i++){
      c.globalAlpha=.08+.2*Math.pow(Math.cos(i*43+time),8);
      c.lineWidth=1.4;
      c.beginPath();c.moveTo(i*.18,0);c.lineTo(i*1.55,-123);c.stroke();
    }
    c.globalAlpha=1;
    for(const [r,count,speed,size,color] of [
      [151,96,.08,.8,"#69ceff88"],[140,3,-.33,1,"#65ecff"],
      [133,7,.4,2,"#ffb450"],[119,1,0,.6,"#b5ffffaa"],
      [89,16,-.6,1,"#56cfff"],[70,3,.9,2,"#a3ffff"]]){
      c.lineWidth=size;c.strokeStyle=color;
      for(let i=0;i<count;i++){
        const a=time*speed+tau*i/count;
        c.beginPath();c.ellipse(0,0,r,r*.163,0,a,a+tau/count*(count===96?.22:count===7?.26:.87));c.stroke();
        if(count===3)halo(r*Math.cos(a),r*.163*Math.sin(a),8,4,"#aaffff");
      }
    }
    for(let i=1;i<=86;i++){
      const f=(i*.618+time*(.14+i%7*.024))%1;
      const a=i*4.3+time*.52;
      const r=(22+i%61)*(1+f);
      c.globalAlpha=Math.sin(f*Math.PI);
      c.fillStyle=i%6?"#81eaff":"#ffbf63";
      c.fillRect(Math.cos(a)*r,Math.sin(a)*r*.16-123*f,1,1+i%4);
    }
    c.globalAlpha=1;
    halo(0,0,95+bass*45,14+bass*8,"#50faff");
    halo(0,0,165,2.4,"#edffff");
    halo(0,0,28,7,"#fff");
  };
})();
