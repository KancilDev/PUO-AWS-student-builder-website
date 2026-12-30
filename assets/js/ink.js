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
      uniform float t,progress,sky,time,rock,beat;
      uniform vec2 cursor;
      float meteor(vec2 uv,float seed){
        float cycle=time*.14+seed;
        float f=fract(cycle)*5.;
        vec2 pos=vec2(.35+.58*fract(floor(cycle)*.618+seed),.06)+vec2(-.42,.29)*f;
        vec2 delta=uv-pos;
        float trail=abs(delta.y+.69*delta.x);
        return (1.-smoothstep(.68,1.,f))*smoothstep(0.,.1,f)
          *exp(-trail*670.-abs(delta.x)*23.)*smoothstep(-.006,.0,delta.x);
      }
      float patchMask(vec2 uv,vec2 center,vec2 radius){
        return 1.-smoothstep(.46,1.,length((uv-center)/radius));
      }
      float beacon(vec2 point,vec2 target,float cycle){
        float f=fract(cycle);
        vec2 delta=point-target*f;
        return sin(f*3.14159)*(exp(-length(delta)*.16)+.85*exp(-length(delta)*.54));
      }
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


        float glow=0.,blend=0.,sunlight=0.;
        vec2 spinAt=p;
        if(sky==1.){
          // Deproject the tilted disc, rotate inside its frame and feather the outer arms.
          vec2 center=vec2(.723,.174);
          mat2 axis=mat2(.866,.5,-.5,.866);
          vec2 disk=axis*((p-center)*vec2(2.,1.));
          disk.y*=1.92;
          float r=length(disk);
          float a=time*.24;
          vec2 spin=mat2(cos(a),sin(a),-sin(a),cos(a))*disk;
          spin.y/=1.92;
          vec2 sampleAt=center+(spin*axis)/vec2(2.,1.);
          blend=1.-smoothstep(.096,.174,r);
          spinAt=sampleAt;
        }else if(sky==7.){
          float fog=noise(p*vec2(5.,20.)-vec2(time*.15,.0));
          glow=.31*fog*patchMask(p,vec2(.45,.58),vec2(.9,.24));
        }else if(sky==6.){
          // Map coordinates in the original illustration, independent of viewport crop.
          vec2 chart=p*vec2(1000.,562.8)-vec2(764.,418.);
          if(length(chart)<155.){
            chart-=vec2(6.,4.)*cursor*smoothstep(4.,64.,length(chart));
            float pulse=.5+.5*sin(time*2.1);
            sunlight=(.26+.58*pulse)*exp(-length(chart)*.052)
              +beacon(chart,vec2(-137.,-2.),time*.24)
              +beacon(chart,vec2(-100.,22.),time*.32+.36)
              +beacon(chart,vec2(12.,55.),time*.35+.75)
              +beacon(chart,vec2(78.,30.),time*.27+.55);
          }
        }else if(sky==4.){
          // Flow along the arc of the nebula. Leave the horizon and solar disc anchored.
          vec2 delta=p-vec2(.73,.4);
          float clouds=max(smoothstep(.79,.98,p.x),1.-smoothstep(.06,.23,p.y));
          clouds*=smoothstep(.33,.57,p.x)*(1.-smoothstep(.64,.81,p.y));
          float flow=noise(p*12.-vec2(time*.26,time*.14))-.5;
          float tide=sin(time*.76-p.x*11.-p.y*6.);
          p+=clouds*(vec2(-delta.y,delta.x)*(.053*tide+.047*flow)+delta*flow*.047);
          // Layered cloud banks below the curved horizon.
          float bank=smoothstep(.866,.929,p.y-.46*(p.x-.49)*(p.x-.49));
          float gust=sin(12.*p.x-16.*p.y-time*.69);
          p.x+=bank*(.019*gust+.006*sin(29.*p.x+time*.91));
          p.y+=bank*.006*sin(23.*p.x-time*.84)*smoothstep(0.,.04,1.-p.y);
          vec2 sun=(p-vec2(.77,.851))*vec2(1.95,1.);
          float distanceToSun=length(sun);
          float angle=atan(sun.x,max(.005,-sun.y));
          float rays=noise(vec2(angle*18.+time*.76,distanceToSun*4.-time*.58));
          sunlight=exp(-distanceToSun*8.)*(.12+beat*.63+.09*sin(time*1.55)
            +.48*rays*rays*smoothstep(.0,.045,-sun.y));
        }else if(sky==5.){
          // Wind travels from the shoulder clasp toward the free folds.
          float hair=patchMask(p,vec2(.128,.428),vec2(.084,.108));
          p.y+=hair*.009*sin(time*2.1+28.*p.x);
          float breath=patchMask(p,vec2(.358,.393),vec2(.115,.08));
          p.y+=breath*.005*sin(time*1.56);
          float saber=patchMask(p,vec2(.245,.125),vec2(.292,.112));
          p.y+=saber*.014*sin(time*1.38);
          glow=saber*.36*(1.+sin(time*2.))*smoothstep(.4,.9,texture2D(art,p).b);
          float cape=patchMask(p,vec2(.68,.241),vec2(.32,.17));
          float train=patchMask(p,vec2(.90,.347),vec2(.20,.13));
          float hem=patchMask(p,vec2(.533,.631),vec2(.093,.153));
          float tail=patchMask(p,vec2(.46,.831),vec2(.23,.145));
          float sleeve=patchMask(p,vec2(.277,.517),vec2(.102,.114));
          float loose=max(max(cape,train),max(hem,tail));
          float phase=19.*p.x+7.*p.y-time*1.65;
          float lift=sin(phase)+.33*sin(phase*1.7+time*.48);
          p+=vec2(.007*cos(phase*.82),.014*lift)*loose
            +vec2(.0045*lift,.003*cos(phase))*sleeve;
        }else if(sky>1.){
          vec3 base=texture2D(art,p).rgb;
          float curtain=smoothstep(.045,.24,base.g-base.r);
          float boundary=sky==2.?smoothstep(.51,.56,p.y)*(1.-smoothstep(.64,.72,p.y)):
            (1.-smoothstep(.33,.46,p.y))*(1.-smoothstep(.87,.91,p.x));
          float wave=sin(31.*p.x+9.*p.y-time*1.25)+.42*sin(55.*p.x+time*1.6);
          float rays=noise(vec2(p.x*170.-time*3.,p.y*4.+time*.33));
          glow=curtain*boundary*(.19+.19*wave+.24*rays);
          p+=curtain*boundary*vec2(.005*cos(time+p.x*18.),.009*wave);
        }
        vec2 px=crop/size*1.45;
        vec2 x=vec2(px.x,0.),y=vec2(0.,px.y);
        float edge=length(vec2(lum(p+x)-lum(p-x),lum(p+y)-lum(p-y)));
        float grain=hash(floor(gl_FragCoord.xy));
        vec3 ink=vec3(.031,.037,.05)+mix(vec3(.88,.83,.75),vec3(1.,.21,.09),rock)*smoothstep(.07,.36,edge);
        float halo=exp(-abs(d)*24.);
        vec3 paint=texture2D(art,p).rgb;
        if(blend>0.)paint=mix(paint,texture2D(art,spinAt).rgb,blend);
        vec3 color=mix(paint,ink,smoothstep(-.08,.065,d));
        color+=mix(vec3(.36,.82,1.),vec3(1.,.06,.025),rock)*(halo*(.43+edge*2.)+exp(-abs(d)*9.)*.12);
        color+=vec3((grain-.5)*.044+step(.986,grain)*halo*.72);
        if(sky==4.||sky==2.)color+=vec3(.66,.93,1.)*meteor(uv,sky*.33);
        if(sky==6. && length(cursor)>.001){
          vec2 star=(uv-(cursor*.5+.5))*size;
          color+=vec3(1.,.64,.21)*exp(-length(star)*.035)*.45;
        }
        if(progress>.001){
          float veil=exp(-abs(d)*10.);
          float cloud=noise(q*8.+vec2(progress*3.,0.));
          color+=veil*cloud*vec3(.15,.23,.26);
          vec2 streak=q/(1.+progress*.55);
          float spark=step(.994,hash(floor(streak*55.)));
          color+=spark*veil*vec3(1.,.87,.57)*(1.-smoothstep(.02,.14,length(fract(streak*55.)-.5)));
        }
        gl_FragColor=vec4(color+sunlight*vec3(1.,.59,.19)*(1.-progress)+glow*vec3(.09,.55,.4)*(1.-progress),1.);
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
    const sky=loc('sky'),time=loc('time'),rock=loc('rock');
    const beat=loc('beat'),cursor=loc('cursor');
    let mx=0,my=0;
    const badge=document.querySelector('#badge-guide');
    badge.addEventListener('pointermove',event=>{
      const box=badge.querySelector('canvas.scroll-ink').getBoundingClientRect();
      if(!box.width)return;
      mx=2*(event.clientX-box.left)/box.width-1;
      my=Math.max(-1,Math.min(1,2*(event.clientY-box.top)/box.height-1));
    });
    badge.addEventListener('pointerleave',()=>{mx=my=0});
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
      const anthem=document.body.classList.contains('anthem');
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
        const moving=scene.sky && rect.bottom>0 && rect.top<innerHeight;
        if(moving)schedule();
        const ratio=Math.min(devicePixelRatio,1.5,1450/Math.max(width,height));
        const w=Math.round(width*ratio),h=Math.round(height*ratio);
        if(!layer.hidden && layer.width===w && layer.height===h && scene.amount===amount && scene.ink===ink && scene.anthem===anthem && (!moving || now-scene.last<(innerWidth<700?65:40)))continue;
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
        if(type==='voucher'){
          u=innerWidth<=1000 ? width*image.height/(height*image.width) : 1;
          left=1-u;v=1;top=0;
        }
        scene.anthem=anthem;
        scene.last=now;
        gl.uniform1f(rock,anthem?1:0);
        gl.uniform1f(time,now*.001);
        gl.uniform1f(sky,scene.sky);
        gl.uniform1f(beat,window.skyBeat||0);
        gl.uniform2f(cursor,mx,my);
        gl.uniform2f(size,w,h);
        gl.uniform2f(crop,u,v);
        gl.uniform2f(offset,left,top);
        gl.uniform1f(clock,amount*3+ink);
        gl.uniform1f(progress,type==='voucher'?0:ink*(.62+.38*amount));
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
        const sky=type==='study'?7:type==='badge'?6:type==='hero'?4:type==='about'?5:type==='voucher'?3:host.matches('.upper') && src.endsWith('lab-orbit.webp')?1:
          host.matches('.lower') && src.endsWith('crew.webp')?2:0;
        scenes.set(host,{sky,host,track,layer,image,type,src});
        observer.observe(host);
        resize.observe(host);
      }
    }
    add('#student-rewards','voucher','voucher-aurora.png');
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
