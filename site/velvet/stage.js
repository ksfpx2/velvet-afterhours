const asset=name=>'velvet/assets/'+name+(name.startsWith('mara-wrap')?'.svg':'.webp');
const names=new Set(['vera','vera-formal']);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=t=>1-Math.pow(1-clamp(t,0,1),3);
function image(name){
  return new Promise((resolve,reject)=>{
    const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=asset(name);
  });
}
function shader(gl,type,src){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  return s;
}
export class Stage{
  constructor(){
    this.canvas=document.querySelector('#cast');this.fallback=document.querySelector('#fallback');
    this.iris=document.querySelector('#iris');this.bgs=[document.querySelector('#bg0'),document.querySelector('#bg1')];
    this.robeFallback=document.querySelector('#robe-fallback');
    this.textures=new Map();this.ready=new Map();this.pointer=[0,0];this.still=false;this.room='';this.bg=0;
    this.current=null;this.previous=null;this.x=.74;this.target=.74;this.startX=.74;this.changed=0;
    this.serial=0;this.irisAnimation=null;this.irisTimer=null;
    this.robe=null;this.oldRobe=null;this.robeSerial=0;this.robeChanged=0;
    try{this.initGL();}catch(e){console.warn('Using image fallback',e);this.gl=null;}
    window.addEventListener('pointermove',e=>{
      this.pointer=[e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1];
    });
    this.frame=this.frame.bind(this);requestAnimationFrame(this.frame);
  }
  initGL(){
    const gl=this.canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
    if(!gl)throw Error('WebGL unavailable');
    const p=gl.createProgram();
    gl.attachShader(p,shader(gl,gl.VERTEX_SHADER,`
      attribute vec2 uv;
      uniform vec4 rect;
      uniform vec2 viewport;
      uniform vec2 pointer;
      uniform float time;
      uniform float motion;
      uniform float gesture;
      varying vec2 tex;
      void main(){
        float v=uv.y;
        float head=1.0-smoothstep(.15,.47,v);
        float edge=pow(abs(uv.x-.5)*2.0,2.0);
        float breath=sin(time*1.65);
        vec2 p=rect.xy+uv*rect.zw;
        p.x+=rect.z*motion*(sin(time*1.25-v*3.0)*.014*(.3+v)
          + sin(time*2.15+v*5.0)*.007*edge
          + pointer.x*.009*head + gesture*.018*sin(v*3.14159));
        p.y+=rect.w*motion*(breath*.004*sin(v*3.14159)
          + sin(time*1.2+uv.x*3.0)*.0025*head);
        gl_Position=vec4(p.x/viewport.x*2.0-1.0,1.0-p.y/viewport.y*2.0,0.0,1.0);
        tex=uv;
      }`));
    gl.attachShader(p,shader(gl,gl.FRAGMENT_SHADER,`
      precision mediump float;
      uniform sampler2D image;
      uniform float opacity;
      varying vec2 tex;
      void main(){vec4 c=texture2D(image,tex);gl_FragColor=vec4(c.rgb,c.a*opacity);}
    `));
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    const verts=[];
    for(let y=0;y<48;y++)for(let x=0;x<40;x++){
      const l=x/40,r=(x+1)/40,t=y/48,b=(y+1)/48;
      verts.push(l,t,r,t,l,b,l,b,r,t,r,b);
    }
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
    const uv=gl.getAttribLocation(p,'uv');gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);
    this.u={};for(const key of ['rect','viewport','pointer','time','motion','gesture','opacity'])
      this.u[key]=gl.getUniformLocation(p,key);
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0,0,0,0);this.gl=gl;this.count=verts.length/2;
  }
  async texture(name){
    if(!this.textures.has(name))this.textures.set(name,image(name).then(im=>{
      let tex=null;const gl=this.gl;
      if(gl){
        tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      }
      const result={im,tex,name};this.ready.set(name,result);return result;
    }));
    return this.textures.get(name);
  }
  preload(){
    for(const n of ['vera-formal','vera-formal-smile','vera-formal-talk','vera-formal-smirk','vera-formal-blink',
      'vera','vera-smile','vera-talk','vera-smirk','vera-blink','mara','mara-suite'])
      this.texture(n).catch(()=>{});
    for(const n of ['lounge','suite','hall','iris-idle_down','iris-idle_side','iris-run','mara-wrap','mara-wrap-open'])
      (n.startsWith('mara-wrap')?this.texture(n):image(n)).catch(()=>{});
  }
  setWardrobe(wardrobe){
    const serial=++this.robeSerial;
    document.getElementById('privacy-curtain').classList.toggle('closed',wardrobe==='private');
    const name=wardrobe==='wrapped'?'mara-wrap':wardrobe==='open'?'mara-wrap-open':null;
    const apply=tex=>{
      if(serial!==this.robeSerial||this.robe?.name===tex?.name)return;
      this.oldRobe=this.robe;this.robe=tex;this.robeChanged=performance.now();
    };
    if(name)this.texture(name).then(apply).catch(()=>{});else apply(null);
  }
  select(room,actor,pose='hold',cue='hold',wardrobe=null){
    this.setWardrobe(wardrobe);
    if(actor!=='mara'){this.robe=null;this.oldRobe=null;}
    const serial=++this.serial;
    if(room!==this.room){
      this.room=room;const next=1-this.bg;
      this.bgs[next].style.backgroundImage='url("'+asset(room)+'")';
      this.bgs[next].classList.add('active');this.bgs[this.bg].classList.remove('active');this.bg=next;
    }
    this.startX=this.x;
    this.target=cue==='lean'?.68:.74;
    this.gesture=cue==='lean'?1:0;
    clearTimeout(this.irisTimer);this.irisAnimation?.cancel();
    if(actor==='iris'){
      this.iris.style.display='block';this.fallback.style.display='none';
      this.iris.src=asset(cue==='cross'?'iris-run':'iris-idle_down');
      this.iris.style.left='64%';this.iris.style.transform='translateX(-50%)';
      if(cue==='cross'&&!this.still){
        this.irisAnimation=this.iris.animate([
          {left:'-10%',transform:'translateX(-50%)'},
          {left:'64%',transform:'translateX(-50%)'}
        ],{duration:2546,easing:'linear',fill:'none'});
        this.irisTimer=setTimeout(()=>{if(serial===this.serial)this.iris.src=asset('iris-idle_down');},2546);
      }else this.iris.src=asset('iris-idle_down');
      this.isIris=true;return;
    }
    this.isIris=false;this.iris.style.display='none';
    const base=actor||'vera-formal';
    let name=base;
    if(names.has(base)&&['smile','talk','smirk'].includes(pose))name=base+'-'+pose;
    const changedActor=this.actor!==base;
    this.actor=base;
    if(changedActor&&cue==='enter'&&!this.still){this.x=1.08;this.startX=1.08;}
    this.moveStart=performance.now();
    this.texture(name).then(tex=>{
      if(serial!==this.serial)return;
      if(this.current?.name!==name){
        this.previous=this.current;this.current=tex;this.changed=performance.now();
      }
      if(!this.gl){
        this.fallback.src=asset(name);this.fallback.style.display='block';
      }
    }).catch(()=>{});
  }
  rect(tex,w,h,x){
    const mobile=w<700;
    let height=h*(mobile?.68:(tex.name.startsWith('mara')?.91:1.02));
    const width=height*tex.im.width/tex.im.height;
    const cx=mobile?w*.68:x*w;
    return [cx-width/2,h-height+h*.015,width,height];
  }
  draw(tex,alpha,w,h,now){
    if(!tex||alpha<=0)return;
    const gl=this.gl,u=this.u,rect=this.rect(tex,w,h,this.x);
    gl.bindTexture(gl.TEXTURE_2D,tex.tex);
    gl.uniform4f(u.rect,...rect);gl.uniform2f(u.viewport,w,h);
    gl.uniform2f(u.pointer,...this.pointer);gl.uniform1f(u.time,now*.001);
    gl.uniform1f(u.motion,this.still?0:1);gl.uniform1f(u.gesture,this.gesture||0);
    gl.uniform1f(u.opacity,alpha);gl.drawArrays(gl.TRIANGLES,0,this.count);
  }
  frame(now){
    requestAnimationFrame(this.frame);
    const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2);
    if(this.canvas.width!==Math.round(w*dpr)||this.canvas.height!==Math.round(h*dpr)){
      this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);
    }
    const t=this.moveStart?ease((now-this.moveStart)/1300):1;
    this.x=this.startX+(this.target-this.startX)*t;
    const fade=this.still?1:ease((now-this.changed)/550);
    if(this.gl){
      const gl=this.gl;gl.viewport(0,0,this.canvas.width,this.canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);
      if(!this.isIris){
        this.draw(this.previous,1-fade,w,h,now);
        const blink=this.current&&names.has(this.actor)&&!this.still&&now%4700<135;
        const face=blink?this.ready.get(this.actor+'-blink')||this.current:this.current;
        this.draw(face,fade,w,h,now);
        const robeFade=this.still?1:ease((now-this.robeChanged)/600);
        this.draw(this.oldRobe,1-robeFade,w,h,now);
        this.draw(this.robe,robeFade,w,h,now);
      }
    }else if(this.current&&!this.isIris){
      const [x,y,rw,rh]=this.rect(this.current,w,h,this.x);
      Object.assign(this.fallback.style,{left:x+'px',top:y+'px',width:rw+'px',height:rh+'px'});
      if(this.robe){
        if(this.robeFallback.dataset.name!==this.robe.name){
          this.robeFallback.src=asset(this.robe.name);this.robeFallback.dataset.name=this.robe.name;
        }
        Object.assign(this.robeFallback.style,{display:'block',left:x+'px',top:y+'px',width:rw+'px',height:rh+'px'});
      }else this.robeFallback.style.display='none';
    }else if(!this.gl){
      this.robeFallback.style.display='none';
    }
    const pan=this.still?0:1;
    this.bgs.forEach((b,i)=>{
      const dx=(Math.sin(now*.00014+i)*.5+this.pointer[0]*.45)*8*pan;
      const dy=Math.cos(now*.00012+i)*2*pan;
      b.style.transform='scale(1.045) translate('+dx+'px,'+dy+'px)';
    });
  }
}
