import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as T from 'three';

const fallback = document.querySelector('.cloud-lab');
const canvas = document.createElement('canvas');
const context = canvas.getContext('webgl2',{alpha:true,antialias:true});
if (context) init();

function init(){
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  renderer.setSize(480,300,false);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(39,1.6,.1,30);
  camera.position.z = 5.55;
  const globe = new T.Group();
  scene.add(globe);
  globe.add(new T.Mesh(new T.SphereGeometry(1.22,64,48),
    new T.MeshPhongMaterial({color:0x151418,shininess:18})));
  const grid = new T.IcosahedronGeometry(1.25,12);
  globe.add(new T.LineSegments(new T.WireframeGeometry(grid),
    new T.LineBasicMaterial({color:0xffdfaa,transparent:true,opacity:.4})));
  const positions = grid.getAttribute('position');
  const light = new T.DirectionalLight(0xffe2b0,3);
  light.position.set(-3,4,3);
  scene.add(light,new T.AmbientLight(0xffffff,1.1));
  const flights=[];
  function node(point,color,radius){
    const dot=new T.Mesh(new T.SphereGeometry(radius,12,8),new T.MeshBasicMaterial({color}));
    dot.position.copy(point);
    globe.add(dot);
    return dot;
  }
  for(let i=0;i<24;i++){
    const a=new T.Vector3().fromBufferAttribute(positions,i*109);
    const b=a.clone().applyAxisAngle(new T.Vector3(0,1,.5*Math.sin(i)).normalize(),1.1+i%3*.25);
    const mid=a.clone().add(b).setLength(2.16);
    const path=new T.QuadraticBezierCurve3(a,mid,b);
    const color=i%3 ? 0xffe5b9 : 0x72dbd7;
    globe.add(new T.Line(new T.BufferGeometry().setFromPoints(path.getPoints(40)),
      new T.LineBasicMaterial({color,transparent:true,opacity:.64})));
    node(a,color,.035);
    flights.push({path,dot:node(a,0xffdd8a,.029)});
  }
  const orbit=new T.Group();
  scene.add(orbit);
  orbit.rotation.set(1.22,.18,-.32);
  orbit.add(new T.Mesh(new T.TorusGeometry(2.03,.006,6,160),
    new T.MeshBasicMaterial({color:0xffdeab,transparent:true,opacity:.8})));
  const blocks=[0xeebc6c,0x15d7c5,0xfad9a0,0xeebc6c].map(color=>{
    const cube=new T.Mesh(new RoundedBoxGeometry(.26,.26,.26,3,.04),new T.MeshStandardMaterial({color,metalness:.48,roughness:.26}));
    orbit.add(cube);
    return cube;
  });
  let x=0,y=0,time=0,last=0,frame,visible=false;
  const rim = new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{tint:{value:new T.Color()}},
    vertexShader:`varying float edge;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        edge=pow(1.-clamp(dot(normalize(normalMatrix*normal),normalize(-p.xyz)),0.,1.),2.2);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying float edge; uniform vec3 tint;
      void main(){gl_FragColor=vec4(tint,edge*.96);}`
  });
  globe.add(new T.Mesh(new T.SphereGeometry(1.256,64,48),rim));
  const fill=new T.PointLight(0x48e5ff,25);
  scene.add(fill);
  function palette(){
    const day=document.documentElement.dataset.theme==='light';
    rim.uniforms.tint.value.set(day?0x06778f:0xffcd83);
    globe.children[0].material.color.set(day?0x194568:0x121829);
    globe.children.forEach(o=>{
      if(o.type==='Line')o.material.color.set(day?0xa36117:0xffdfaa);
    });
    orbit.children[0].material.color.set(day?0x995213:0xffdeab);
    light.intensity=day?4:2.8;
  }
  palette();
  document.addEventListener('palette',()=>{palette();draw();});
  // Keep native playback until the browser permits Web Audio.
  const audio=document.querySelector("#intro");
  let analyser, bins, contextAudio, level=0;
  async function attach(){
    if(analyser || !window.AudioContext || location.protocol==="file:")return;
    contextAudio ||= new AudioContext();
    await contextAudio.resume();
    if(analyser || contextAudio.state!=="running")return;
    analyser=contextAudio.createAnalyser();
    analyser.fftSize=512;
    analyser.smoothingTimeConstant=.64;
    bins=new Uint8Array(analyser.frequencyBinCount);
    const source=contextAudio.createMediaElementSource(audio);
    source.connect(contextAudio.destination);
    source.connect(analyser);
    for(const event of ["playing","pointerdown","keydown"])document.removeEventListener(event,attach,true);
  }
  for(const event of ["playing","pointerdown","keydown"])document.addEventListener(event,attach,true);
  function react(){
    let bass=0;
    if(analyser && !audio.muted && !audio.paused){
      analyser.getByteFrequencyData(bins);
      bass=Math.max(0,(bins[1]+bins[2]+bins[3])/765-.32)*1.45;
    }
    level+=(bass-level)*.32;
    globe.scale.setScalar(1+level*.054);
    fill.intensity=25+level*65;
    orbit.scale.setScalar(1+level*.04);
  }
  function draw(){
    react();
    fill.position.set(2.5*Math.cos(time),-1.8,2.8);
    globe.rotation.set(.22+y,time*.19+x,-.24);
    flights.forEach(({path,dot},i)=>path.getPoint((time*.39+i*.37)%1,dot.position));
    blocks.forEach((cube,i)=>{
      const a=time*.49+i*Math.PI/2;
      cube.position.set(2.03*Math.cos(a),2.03*Math.sin(a),0);
      cube.rotation.set(a,time,a);
    });
    renderer.render(scene,camera);
  }
  function loop(now){
    if(now-last>=30){
      time+=Math.min(60,now-last)/1000;
      last=now;
      draw();
    }
    frame=requestAnimationFrame(loop);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(visible && !document.hidden && document.body.classList.contains('running')) frame=requestAnimationFrame(loop);
  }
  draw();
  canvas.className='cloud-lab';
  canvas.style.aspectRatio='8 / 5';
  fallback.replaceWith(canvas);
  canvas.onpointermove=e=>{
    const r=canvas.getBoundingClientRect();
    x=((e.clientX-r.left)/r.width-.5)*1.6;
    y=((e.clientY-r.top)/r.height-.5)*.9;
  };
  canvas.onpointerleave=()=>{x=y=0};
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas);
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
}
