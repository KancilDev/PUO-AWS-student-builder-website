import * as T from 'three';

// Hot plasma and electrical discharge colours, keyed by the local playlist.
const themes = {
  'imperial-march':[0xff2410,0xff6177],
  'pumped-up-kicks':[0x22edbe,0x47baff],
  'you-make-my-dreams':[0xff8870,0x79eeff],
  'rein-me-in':[0x54baff,0xd7a9ff],
  'earned-it':[0xaf64ff,0xffaf66],
  'the-reason':[0xff7c27,0x98cfff],
  'kings-queens-sped-up':[0xff4891,0xac9bff],
  'wheel-in-the-sky':[0xff700d,0xffdb71],
  'dont-stop-believin':[0xff9814,0xffce55],
  'young-and-beautiful':[0xad72ff,0xffb5ee]
};

export function storm(scene,globe,orbit,fill,rim,audio){
  const strength=document.getElementById('planet-power');
  try {strength.value=localStorage.planetPower ?? 75;} catch {}
  strength.oninput=()=>{try{localStorage.planetPower=strength.value;}catch{}};
  const hot=new T.Color(),cold=new T.Color(),target=new T.Color(),ice=new T.Color();
  function theme(){
    const key=audio.src.split('/').pop().split('.')[0];
    const pair=themes[key] || [0xff861e,0x4dcfff];
    target.set(pair[0]);ice.set(pair[1]);
  }
  theme();hot.copy(target);cold.copy(ice);
  audio.addEventListener('loadstart',theme);
  const effects=new T.Group();
  scene.add(effects);
  const glow={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
  const uniforms={hot:{value:hot},cold:{value:cold},clock:{value:0},bass:{value:0},
    energy:{value:0},wave:{value:2},detail:{value:0}};
  // The shell extends beyond the planet's silhouette. Sample turbulence in
  // Cartesian coordinates so there is no seam at the angular wraparound.
  const corona=new T.Mesh(new T.PlaneGeometry(5.8,3.92),new T.ShaderMaterial({
    ...glow,uniforms,
    vertexShader:`varying vec2 xy;
      void main(){xy=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 xy;
      uniform float clock,bass,energy,wave,detail;
      uniform vec3 hot,cold;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
        return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
      }
      void main(){
        float r=length(xy),d=max(0.,r-1.28-bass*.07);
        vec2 dir=xy/max(r,.001);
        vec2 uv=dir*10.+vec2(clock*.38,d*3.-clock*1.6);
        float flow=noise(uv);
        float n=.5*flow+.3*noise(uv*2.5+flow*2.)+.2*noise(uv*6.+flow*4.);
        float heat=max(0.,n*1.48-d/(.34+.49*bass));
        float fire=heat*heat*exp(-d*2.);
        float ring=exp(-abs(d-wave)*110.)*max(0.,1.-wave);
        float cloud=noise(xy*2.+clock*.08+flow*.33)*exp(-d*1.5);
        vec3 rgb=hot*(fire*1.6+.32*exp(-d*5.))+cold*(ring+.36*cloud+detail*fire*.4);
        float fade=(1.-smoothstep(1.65,1.95,abs(xy.y)))*(1.-smoothstep(2.35,2.88,abs(xy.x)));
        float peak=max(.001,max(rgb.r,max(rgb.g,rgb.b)));
        gl_FragColor=vec4(rgb/peak,fade*energy*min(peak,1.));
      }`
  }));
  effects.add(corona);
  const bolt=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial(glow));
  effects.add(bolt);
  const axis=new T.Vector3(0,0,1);
  function strike(){
    const points=[];
    const angle=Math.random()*Math.PI*2;
    const start=new T.Vector3(Math.cos(angle),Math.sin(angle),.22);
    function branch(p,length,turn,depth){
      for(let j=1;j<=length;j++){
        const q=p.clone().applyAxisAngle(axis,turn+(Math.random()-.5)*.09);
        q.z+=.045+(Math.random()-.5)*.09;
        q.setLength(1.29+Math.random()*.08);
        points.push(p,q);
        if(depth && j%7===0)branch(q,6,-turn*.85,0);
        p=q;
      }
    }
    branch(start.setLength(1.3),28,.042,1);
    bolt.geometry.setFromPoints(points);
  }
  const count=innerWidth<700?56:120;
  const sparks=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({...glow,size:.024}));
  const coords=new T.BufferAttribute(new Float32Array(count*3),3);
  sparks.geometry.setAttribute('position',coords);
  sparks.frustumCulled=false;
  effects.add(sparks);
  const trails=Array.from({length:4},()=>{
    const m=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(.38,.19,0)]),new T.LineBasicMaterial(glow));
    effects.add(m);return m;
  });
  const bins=new Uint8Array(256);
  let low=0,high=0,mean=0,energy=0,age=2,phase=0,speed=0;
  const base=new T.Color();
  return function update(dt,time){
    const a=window.chapterAnalyser;
    const gain=Number(strength.value)/100;
    const active=a && !audio.paused && !audio.muted && audio.volume>0 && gain>0;
    let bass=0,treble=0,mid=0;
    if(active){
      a.getByteFrequencyData(bins);
      const band=(from,to)=>{
        let sum=0;
        for(let i=from;i<to;i++)sum+=bins[i];
        return sum/((to-from)*255);
      };
      bass=band(1,4);mid=band(4,22);treble=band(24,92);
    }
    age+=dt;
    const attack=bass+.55*mid+.4*treble;
    if(active && age>.58 && attack>mean+.084 && attack>.32){
      age=0;strike();
    }
    mean+=(attack-mean)*dt*3;
    low+=(bass*gain-low)*dt*10;
    high+=(treble*gain-high)*dt*9;
    energy+=(Math.min(1,attack*1.4)*gain-energy)*dt*6;
    hot.lerp(target,dt*3);cold.lerp(ice,dt*3);
    const day=document.documentElement.dataset.theme==='light';
    rim.uniforms.tint.value.set(day?0x06778f:0xffcd83).lerp(hot,energy);
    fill.color.copy(base.set(0x48e5ff)).lerp(cold,energy);
    fill.intensity=26+low*42;
    globe.scale.setScalar(1+low*.065);
    orbit.scale.setScalar(1+low*.052);
    speed+=dt*(low*.7+high);
    effects.visible=energy>.012;
    if(!effects.visible)return speed;
    phase+=dt*(.55+low+high);
    uniforms.clock.value=phase;
    uniforms.energy.value=energy;
    uniforms.bass.value=low;
    uniforms.detail.value=high;
    uniforms.wave.value=age*1.42;
    bolt.visible=age<.4;
    bolt.material.color.copy(cold).lerp(base.set(0xffffff),.34);
    bolt.material.opacity=Math.min(1,energy*1.6)*Math.exp(-age*4);
    sparks.material.color.copy(hot).lerp(base.set(0xffffff),.36);
    sparks.material.opacity=energy*Math.max(0,1-age*1.16);
    sparks.visible=sparks.material.opacity>.01;
    if(sparks.visible){
      for(let i=0;i<count;i++){
        const theta=i*2.4+time*.15,r=1.23+age*(.35+i%11*.13);
        coords.setXYZ(i,r*Math.cos(theta),r*Math.sin(theta),Math.sin(i*13)*.65);
      }
      coords.needsUpdate=true;
    }
    trails.forEach((m,i)=>{
      const u=(phase*.46+i*.257)%1;
      m.position.set(3.1-u*6.2,2.05-u*3.1-i*.36,-.8);
      m.material.color.copy(cold);
      m.material.opacity=Math.max(0,energy-.33)*Math.sin(u*Math.PI);
    });
    return speed;
  };
}
