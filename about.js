import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const art = document.querySelector('.about-art')
if (art) {
  let visible = false, start, frame, last, time = 0
  function update() {
    cancelAnimationFrame(frame)
    if (!visible || document.hidden || !document.body.classList.contains('running')) return
    start ??= build()
    last = performance.now()
    function tick(now) {
      time += Math.min(.08, (now-last)/1000)
      last = now
      start(time)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; update()}).observe(art)
  new MutationObserver(update).observe(document.body,{attributeFilter:['class']})
  document.addEventListener('visibilitychange',update)
}

function build(){
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context) return ()=>{}
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-2,2,2,-2,.1,30)
  camera.position.set(0,1.46,8)
  scene.add(new T.HemisphereLight(0xf4fcff,0x8a7561,1.7))
  const sun=new T.DirectionalLight(0xffdbad,2.7)
  sun.position.set(-3,4,4)
  const rim=new T.DirectionalLight(0xffb044,4)
  rim.position.set(3,2,-3)
  const glow=new T.PointLight(0x33eeff,0,2)
  scene.add(sun,rim,glow)
  let mixer,blade
  new GLTFLoader().load('assets/models/warrior.glb',model=>{
    scene.add(model.scene)
    mixer=new T.AnimationMixer(model.scene)
    for(const clip of model.animations) mixer.clipAction(clip).play()
    blade=model.scene.getObjectByName('Energy_Blade')
    if(blade){
      for(let i=1;i<=5;i++){
        const halo=new T.Mesh(new T.CylinderGeometry(.027+i*.013,.027+i*.013,1.5,16),
          new T.MeshBasicMaterial({color:0x00ddff,transparent:true,opacity:.33/i,blending:T.AdditiveBlending,depthWrite:false}))
        halo.rotation.x=Math.PI/2
        halo.position.z=.75
        blade.add(halo)
      }
    }
    art.append(canvas)
    new ResizeObserver(()=>{
      const size=Math.min(1100,Math.max(1,canvas.clientWidth*devicePixelRatio))
      renderer.setSize(size,size,false)
    }).observe(canvas)
  },undefined,()=>console.warn('Using the About illustration'))
  return t=>{
    if(!mixer)return
    // Blender frames 1 through 120, with frame 121 closing the loop.
    mixer.setTime((t+64/24)%5+1/24)
    if(blade){
      glow.position.set(0,0,.28)
      blade.localToWorld(glow.position)
      glow.intensity=blade.scale.z*.45
    }
    renderer.render(scene,camera)
    art.classList.add('flying')
  }
}
