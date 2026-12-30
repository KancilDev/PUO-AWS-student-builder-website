// One renderer shared by the visible paintings. Scroll position drives both directions.
(() => {
    const canvas=document.createElement('canvas');
    const gl=canvas.getContext('webgl',{alpha:false,antialias:false});
    if(!gl)return;
    const program=gl.createProgram();
    function shader(type,source){
      const s=gl.createShader(type);
      gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){
        console.warn(gl.getShaderInfoLog(s));return false;
      }
      gl.attachShader(program,s);return true;
    }
    if(!shader(gl.VERTEX_SHADER,`
      attribute vec2 pos;
      void main(){gl_Position=vec4(pos,0.,1.);}
    `) || !shader(gl.FRAGMENT_SHADER,`
      precision highp float;
      uniform sampler2D art;
      uniform vec2 size,offset,crop;
      uniform float t,progress;
      float lum(vec2 p){return dot(texture2D(art,p).rgb,vec3(.3,.59,.11));}
      float hash(vec2 p){return fract(sin(dot(p,vec2(41.7,289.1)))*43758.54);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec2 uv=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y);
        vec2 q=(uv-.5)*vec2(1.,1.12);
        float n=noise(q*6.+t*.21)*.12+noise(q*15.-t*.24)*.045+noise(q*48.+t*.32)*.018;
        float d=length(q)-n-mix(.93,-.34,progress);
        vec2 p=uv*crop+offset;

        vec2 px=crop/size*1.45;
        vec2 x=vec2(px.x,0.),y=vec2(0.,px.y);
        float edge=length(vec2(lum(p+x)-lum(p-x),lum(p+y)-lum(p-y)));
        float grain=hash(floor(gl_FragCoord.xy));
        vec3 ink=vec3(.031,.037,.05)+vec3(.88,.83,.75)*smoothstep(.07,.36,edge);
        float halo=exp(-abs(d)*24.);
        vec3 color=mix(texture2D(art,p).rgb,ink,smoothstep(-.08,.065,d));
        color+=vec3(.36,.82,1.)*(halo*(.43+edge*2.)+exp(-abs(d)*9.)*.12);
        color+=vec3((grain-.5)*.044+step(.986,grain)*halo*.72);
        gl_FragColor=vec4(color,1.);
      }
    `))return;
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
    gl.useProgram(program);
    const pos=gl.getAttribLocation(program,'pos');
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    const loc=name=>gl.getUniformLocation(program,name);
    const size=loc('size'),crop=loc('crop'),offset=loc('offset'),clock=loc('t'),progress=loc('progress');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const scenes=new Map();
    let frame=0, lastY=Math.max(0,scrollY), lastDown=-Infinity;
    const holdMs=500, fadeMs=1200, riseMs=400;
    let intensity=0, previousTime=0;
    function onScroll(){
      const y=Math.max(0,scrollY);
      if(y===lastY)return;
      lastDown=y>lastY ? performance.now() : -Infinity;
      lastY=y;
      schedule();
    }
    function schedule(){
      if(!frame)frame=requestAnimationFrame(render);
    }
    function render(now){
      frame=0;
      const enabled=!reduced.matches && document.body.classList.contains('running') && !gl.isContextLost();
      // Keep framing tied to position, but let the ink recede at any stopping point.
      const down=enabled && now-lastDown<holdMs;
      const dt=Math.max(0,now-previousTime);
      previousTime=now;
      intensity=enabled ? Math.max(0,Math.min(1,intensity+(down ? Math.min(dt,50)/riseMs : -dt/fadeMs))) : 0;
      if(down || intensity>0)schedule();
      const ink=intensity*intensity*(3-2*intensity);
      for(const scene of scenes.values()){
        const {host,track,layer,image,type}=scene;
        if(!enabled || !scene.visible){
          if(scene.texture){
            gl.deleteTexture(scene.texture);
            scene.texture=null;
            layer.width=layer.height=1;
          }
          layer.hidden=true;
          continue;
        }
        if(!image.src)image.src=scene.src;
        if(!image.naturalWidth)continue;
        const rect=track.getBoundingClientRect();
        const chapter=type==='chapter';
        const about=type==='about';
        const start=chapter ? host.getBoundingClientRect().height*.15 : about || type==='hero' ? 0 : innerHeight*.32;
        const distance=chapter ? Math.max(innerHeight*.45,rect.height-innerHeight+start) :
          about ? innerHeight*.77 : Math.min(innerHeight,rect.height)*.68;
        const amount=Math.max(0,Math.min(1,(start-rect.top)/distance));
        const width=layer.parentElement.clientWidth;
        const height=type==='badge' && layer.hidden ? host.querySelector('img').clientHeight : layer.clientHeight || host.clientHeight;
        if(!width || !height)continue;
        const ratio=Math.min(devicePixelRatio,1.5,1450/Math.max(width,height));
        const w=Math.round(width*ratio),h=Math.round(height*ratio);
        if(!layer.hidden && layer.width===w && layer.height===h && scene.amount===amount && scene.ink===ink)continue;
        if(!scene.texture){
          scene.texture=gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D,scene.texture);
          for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
        }else gl.bindTexture(gl.TEXTURE_2D,scene.texture);
        if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h}
        gl.viewport(0,0,w,h);
        const split=chapter || type==='collab';
        const aspect=width*image.height/(height*image.width*(split?2.04:1));
        const zoom=type==='library' ? 1 : 1+.1*amount;
        let u=Math.min(1,aspect)/zoom,v=Math.min(1,1/aspect)/zoom;
        let left=(1-u)*(about ? .15 : type==='badge' && width<=820 ? .85 : chapter ? .72 : .5);
        let top=(1-v)*(about ? .2 : .25);
        if(split){
          v/=2.04;
          top=host.matches('.lower,#events .sky-scene,#collaborate')?1-v:0;
        }
        if(type==='library'){u=1;v=1;left=0;top=0}
        if(type==='hero'){
          u=width<=860?Math.min(1,width/(height*1.95)):1;
          left=1-u;top=0;v=1;
        }
        gl.uniform2f(size,w,h);
        gl.uniform2f(crop,u,v);
        gl.uniform2f(offset,left,top);
        gl.uniform1f(clock,amount*3+ink);
        gl.uniform1f(progress,ink*(.62+.38*amount));
        gl.drawArrays(gl.TRIANGLES,0,3);
        if(layer.width!==w || layer.height!==h){layer.width=w;layer.height=h}
        layer.getContext('2d').drawImage(canvas,0,0);
        layer.hidden=false;
        scene.amount=amount;
        scene.ink=ink;
      }
    }
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)scenes.get(entry.target).visible=entry.isIntersecting;
      schedule();
    },{rootMargin:'180px'});
    const resize=new ResizeObserver(schedule);
    function add(selector,type,file){
      for(const host of document.querySelectorAll(selector)){
        const layer=document.createElement('canvas');
        layer.className='scroll-ink';
        layer.hidden=true;
        layer.setAttribute('aria-hidden','true');
        const image=new Image();
        image.onload=schedule;
        const track=host.closest('.chapter-scroll') || (type==='about'?host.closest('#about'):host);
        const src=host.querySelector(':scope > img')?.src || 'assets/img/'+file;
        host.append(layer);
        scenes.set(host,{host,track,layer,image,type,src});
        observer.observe(host);
        resize.observe(host);
      }
    }
    add('#hero','hero','orb-dawn.webp');
    add('.about-sky','about','floating-jedi.webp');
    add('.chapter-scroll .sky-scene','chapter','sky-chapters.webp');
    add('.study-portrait','study','study-expedition.png');
    add('.badge-scene','badge');
    add('.library-art','library','lantern-keeper.png');
    add('#collaborate','collab','signal.webp');
    function sync(){
      document.querySelector('#about').classList.toggle('ink-active',!reduced.matches && document.body.classList.contains('running') && !gl.isContextLost());
      schedule();
    }
    new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
    reduced.addEventListener('change',sync);
    canvas.addEventListener('webglcontextlost',sync);
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',schedule);
    sync();
})();
