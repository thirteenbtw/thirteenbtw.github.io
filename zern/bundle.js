/* Zern dots: a dithered landscape in WebGL 1. window.Zern.dots(canvas, options) */
window.Zern=window.Zern||{};
window.Zern.dots=function(cv,opt){
 opt=opt||{};const gl=cv.getContext('webgl');if(!gl)return null;
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const clearSel=opt.clear||'[data-clear],h1,h2,h3,p,.f-fact,.f-label,.f-item,.f-answer,.f-query,.f-window,input';
 const FS=`precision highp float;
uniform float time,clock,light,reach,stir;
uniform vec2 pointer,size;
uniform vec3 ink,paper;
uniform float scroll;
uniform vec4 boxes[24];
float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

float fbm(vec2 p) {
    float sum = 0.0, amp = 0.5;
    for (int i = 0; i < 4; i++) {
        sum += noise(p) * amp;
        p = p * 2.03 + 17.0;
        amp *= 0.5;
    }
    return sum / 0.9375;
}

void main() {
    vec2 dot_ = floor(vec2(gl_FragCoord.x, size.y - gl_FragCoord.y));
    float height = (dot_.y + 0.5) / size.y;
    vec2 qt = vec2((dot_.x + 0.5) / size.x, height);
    vec2 off = dot_ - pointer;
    float far = length(off);
    vec2 out_ = far > 0.0 ? off / far : vec2(0.0);
    float push = exp(-far * far / 1100.0) * 18.0;
    float rings = sin(far * 0.5 - clock * 8.0) * exp(-far / 46.0) * 4.0 * stir;
    vec2 q = (dot_ - out_ * (push + rings) * reach) / size.y;
    q.y += scroll * 0.45;
    q.x += scroll * 0.12;

    vec2 bend = vec2(fbm(q * 1.3 + vec2(0.0, time * 0.030)), fbm(q * 1.3 + vec2(5.2, -time * 0.024)));
    float body = fbm(q * vec2(1.1, 3.0) + 2.4 * bend + vec2(-time * 0.020, 0.0));
    float strands = fbm(q * vec2(2.6, 11.0) + 3.4 * bend + vec2(-time * 0.055, time * 0.01));
    float tone = smoothstep(0.34, 0.72, body) * 0.80;
    tone *= 0.45 + 1.1 * smoothstep(0.30, 0.70, strands);
    float deep = smoothstep(0.0, 0.8, scroll);
    float rise = smoothstep(mix(0.30, -0.45, deep), mix(0.92, 0.75, deep), height + (bend.x - 0.5) * 0.45);
    float side = smoothstep(0.10, 0.95, abs(qt.x - 0.5) * 2.0);
    tone *= rise * (0.45 + 0.95 * rise) * mix(1.0, 0.55 + 0.75 * side, deep);
    tone = max(tone, smoothstep(0.50, 0.80, body) * 0.10);
    float clear = 1.0;
    for (int i = 0; i < 24; i++) {
        vec4 b = boxes[i];
        if (b.z > 0.0) clear = min(clear, smoothstep(0.0, 40.0, length(max(abs(dot_ - b.xy) - b.zw, 0.0))));
    }
    tone *= mix(0.015, 1.0, clear);
    tone *= mix(0.55, 1.0, light);
    tone *= 1.0 - smoothstep(0.80, 1.0, height);
    tone = mix(tone, min(tone, 1.0) * 0.55, light);
    tone *= 1.0 - exp(-far * far / 260.0) * reach * 0.85;

    float order = fract(dot(dot_, vec2(0.7548776662, 0.5698402910)));
    vec3 color = tone > order ? ink : paper;

    float dark = 1.0 - light;
    float star = hash(dot_ * 0.731 + 3.0);
    if (star > 0.9987 && clear > 0.9) {
        float blink = step(0.22, fract(star * 733.0 + clock * (0.02 + 0.05 * hash(dot_))));
        if (blink * dark > 0.5)
            color = ink;
    }
    float turn = floor(clock / 37.0);
    float fall = (clock - turn * 37.0) / 0.9;
    if (dark > 0.5 && fall < 1.0) {
        vec2 start = vec2(hash(vec2(turn, 1.0)) * 0.7 + 0.15, hash(vec2(turn, 2.0)) * 0.22 + 0.06) * size;
        vec2 along = normalize(vec2(110.0, 38.0));
        vec2 rel = dot_ - (start + vec2(110.0, 38.0) * fall);
        float back = -dot(rel, along);
        if (back >= 0.0 && back < 26.0 * (1.0 - fall) + 3.0 && abs(dot(rel, vec2(-along.y, along.x))) < 0.6)
            color = ink;
    }
    gl_FragColor = vec4(color, 1.0);
}
`;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.warn(gl.getShaderInfoLog(o));return o};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const U=n=>gl.getUniformLocation(p,n);let time=20,clk=36,reach=0,want=0,stir=0,px=-1000,py=-1000,tx=-1000,ty=-1000,ink,paper,due=0;
 const rgb=n=>{cv.style.color='var(--'+n+')';return getComputedStyle(cv).color.match(/[\d.]+/g).slice(0,3).map(v=>v/255)};
 const lum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2];
 function render(){const box=cv.getBoundingClientRect();if(!box.width||!box.height)return;
  const w=box.width>900?640:Math.round(box.width/2),h=Math.max(1,Math.round(w*box.height/box.width));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
  const k=w/box.width,B=new Float32Array(96);let n=0;
  for(const el of document.querySelectorAll(clearSel)){const r=el.getBoundingClientRect();if(n>23)break;if(!r.width||r.bottom<box.top||r.top>box.bottom)continue;B.set([(r.left+r.width/2-box.left)*k,(r.top+r.height/2-box.top)*k,r.width/2*k,r.height/2*k],n*4);n++}
  gl.uniform2f(U('size'),w,h);gl.uniform1f(U('time'),time);gl.uniform1f(U('clock'),clk);gl.uniform1f(U('reach'),reach);gl.uniform1f(U('stir'),stir);gl.uniform2f(U('pointer'),px,py);
  gl.uniform1f(U('light'),lum(paper)>lum(ink)?1:0);gl.uniform3fv(U('ink'),ink);gl.uniform3fv(U('paper'),paper);
  gl.uniform1f(U('scroll'),opt.scroll!=null?opt.scroll:scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
  gl.uniform4fv(U('boxes[0]'),B);gl.drawArrays(gl.TRIANGLES,0,3)}
 const redraw=()=>{ink=rgb('fg');paper=rgb('bg');render()};
 const soon=()=>{if(!due)due=requestAnimationFrame(()=>{due=0;redraw()})};
 addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();tx=(e.clientX-b.left)/b.width*cv.width;ty=(e.clientY-b.top)/b.height*cv.height;if(px<-500){px=tx;py=ty}want=1;stir=1},{passive:true});
 document.addEventListener('pointerleave',()=>want=0);addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')want=0});
 addEventListener('scroll',soon,{passive:true});addEventListener('resize',soon);
 new MutationObserver(soon).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class','style']});
 let timer=0;if(!still)timer=setInterval(()=>{if(document.hidden||!ink)return;time+=.08;clk+=.08;reach+=(want-reach)*.3;stir*=.9;
  const dx=tx-px,dy=ty-py,d=Math.hypot(dx,dy),s=Math.min(1,520*.08/(d||1));px+=dx*s;py+=dy*s;render()},80);
 redraw();document.fonts&&document.fonts.ready.then(redraw);
 return {redraw,stop(){clearInterval(timer)}}
};
