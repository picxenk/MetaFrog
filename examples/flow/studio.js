import {compile} from "./index.js"
const en=new URLSearchParams(location.search).get("lang")==="en"
const english=en?await import("../../english.js"):null

const presets={
  "만화경":`field = noise 5 0.18
wave = osc 8 0.3

wave
  | distort field 0.45
  | kaleid 8
  | rotate (time * 9)
  | palette mint
  | out`,
  "마우스와 파동":`a = noise 3
b = stripes 12
mask = circle 0.45
b | distort a mouse.x
  | rotate (mouse.y * 180)
  | multiply mask
  | palette dusk
  | out`,
  "잔상":`dot = circle 0.045
  | translate (cos(time) * 0.3) (sin(time * 2) * 0.3)

previous
  | rotate 1
  | zoom 1.006
  | blend dot 0.09
  | out`,
  "격자":`circle (0.24 + sin(time) * 0.12)
  | repeat 7
  | rotate (time * 6)
  | palette ice
  | out`
}
const $=s=>document.querySelector(s)
const canvas=$("canvas"),gl=canvas.getContext("webgl2",{antialias:false,preserveDrawingBuffer:true})
const select=$("select"),editor=$("textarea"),pause=$("#pause")
const buttons=[...document.querySelectorAll("#views button")]
if(en){
  document.documentElement.lang="en"
  select.setAttribute("aria-label","Flow presets")
  editor.setAttribute("aria-label","Flow source")
  $("#run").textContent="▶ Run"
  $("#reset").textContent="Reset"
  buttons[0].textContent="Node graph"
  $("details").innerHTML=`<summary>Flow syntax</summary>
  Write one <b>name = source | effect</b> per line. End the final pipeline with <b>| out</b>. Start comments with # and wrap expressions in parentheses, e.g. (time * 30). Rotation uses degrees. Mouse coordinates range from 0 to 1.
  <br>Sources · noise, osc, stripes, circle, gradient, previous (last frame)
  <br>Transforms · rotate, scale, zoom, translate, repeat, kaleid, pixelate
  <br>Compositing · distort, modulate, blend, add, multiply, difference
  <br>Color · invert, threshold, palette (mint / dusk / ice)`
}
let model,view=0,frame,seconds=0,last,paused=false,debounce
let mouse=[.5,.5]
canvas.onpointermove=e=>{
  const rect=canvas.getBoundingClientRect()
  mouse=[(e.clientX-rect.left)/rect.width,1-(e.clientY-rect.top)/rect.height]
}

function inspect(){
  buttons.forEach((b,i)=>b.setAttribute("aria-pressed",view===i))
  const graph=$("#graph"),pre=$("pre")
  graph.hidden=view!==0
  pre.style.display=view?"block":"none"
  pre.hidden=!view
  if(!model)return
  if(view){
    pre.textContent=view===1?JSON.stringify(model.ast,null,2):model.glsl
    return
  }
  const columns=[],positions=[]
  let paths="",boxes=""
  model.graph.forEach(({name,inputs},i)=>{
    const depth=Math.max(0,...inputs.map(n=>positions[n].depth+1))
    const row=columns[depth]??0
    columns[depth]=row+1
    const x=12+depth*128,y=14+row*58
    positions[i]={depth,x,y}
    for(const input of inputs){
      const p=positions[input]
      paths+=`<path d="M${p.x+96} ${p.y+18} C${p.x+118} ${p.y+18} ${x-22} ${y+18} ${x} ${y+18}" fill="none" stroke="#448968" stroke-width="2"/>`
    }
    boxes+=`<rect x="${x}" y="${y}" width="96" height="36" rx="8" fill="${inputs.length?"#207e51":"#193a32"}"/><text x="${x+48}" y="${y+23}" text-anchor="middle" fill="white" font-size="13">${name}</text>`
  })
  graph.innerHTML=`<svg width="${columns.length*128}" height="${Math.max(...columns)*58+8}">${paths}${boxes}</svg>`
}
buttons.forEach((b,i)=>b.onclick=()=>{view=i;inspect()})

function shader(type,source){
  const s=gl.createShader(type)
  gl.shaderSource(s,source)
  gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){
    const error=gl.getShaderInfoLog(s)
    gl.deleteShader(s)
    throw Error(error)
  }
  return s
}
let program,texture
function render({glsl,feedback}){
  if(!gl)throw Error("WebGL 2가 필요합니다. AST와 GLSL은 아래에서 확인할 수 있습니다.")
  const fragment=shader(gl.FRAGMENT_SHADER,glsl)
  const vertex=shader(gl.VERTEX_SHADER,`#version 300 es
    void main(){
      vec2 pos=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
      gl_Position=vec4(pos,0.,1.);
    }`)
  const next=gl.createProgram()
  for(const s of [vertex,fragment]){
    gl.attachShader(next,s)
    gl.deleteShader(s)
  }
  gl.linkProgram(next)
  if(!gl.getProgramParameter(next,gl.LINK_STATUS)){
    const error=gl.getProgramInfoLog(next)
    gl.deleteProgram(next)
    throw Error(error)
  }
  if(program)gl.deleteProgram(program)
  if(texture)gl.deleteTexture(texture)
  program=next
  gl.useProgram(program)
  if(feedback){
    texture=gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,texture)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  }
  const time=gl.getUniformLocation(program,"time")
  const pointer=gl.getUniformLocation(program,"mouse")
  seconds=0
  last=performance.now()
  function tick(now){
    if(!paused){
      seconds+=(now-last)/1000
      gl.uniform1f(time,seconds)
      gl.uniform2fv(pointer,mouse)
      gl.drawArrays(gl.TRIANGLES,0,3)
      if(feedback)gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,512,512)
    }
    last=now
    frame=requestAnimationFrame(tick)
  }
  tick(last)
}
function run(){
  clearTimeout(debounce)
  cancelAnimationFrame(frame)
  pause.disabled=true
  paused=false
  pause.textContent=en?"Pause":"일시정지"
  const status=$("output")
  try{
    model=compile(editor.value)
    inspect()
    render(model)
    status.className=""
    status.textContent=`${model.graph.length}${en?" nodes":"개 노드"} · WebGL 2 · 512 × 512`
    pause.disabled=false
  }catch(e){
    status.className="error"
    status.textContent=en?english.translateCode(e.message):e.message
  }
}
for(const [i,key] of Object.keys(presets).entries())select.add(new Option(en?["Kaleidoscope","Mouse waves","Trails","Grid"][i]:key,key))
select.onchange=$("#reset").onclick=()=>{editor.value=presets[select.value];run()}
$("#run").onclick=run
pause.onclick=()=>{paused=!paused;pause.textContent=en?(paused?"Play":"Pause"):(paused?"재생":"일시정지")}
editor.oninput=()=>{clearTimeout(debounce);debounce=setTimeout(run,450)}
select.onchange()
