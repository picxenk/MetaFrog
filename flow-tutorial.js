const vertex=`#version 300 es
void main(){
  vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(p,0.,1.);
}`
const fragment=`#version 300 es
precision highp float;
uniform float time;
out vec4 color;
void main(){
  float x=gl_FragCoord.x/512.-.5;
  float v=.5+.5*sin(6.283185*(x*8.+time*.2));
  color=vec4(vec3(v),1.);
}`
const setup=`const gl=canvas.getContext("webgl2")
if(!gl) throw Error("WebGL 2 required")`
const pipeline=`function shader(type,text){
  const s=gl.createShader(type)
  gl.shaderSource(s,text)
  gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))
    throw Error(gl.getShaderInfoLog(s))
  return s
}
const program=gl.createProgram()
for(const s of [
  shader(gl.VERTEX_SHADER,${JSON.stringify(vertex)}),
  shader(gl.FRAGMENT_SHADER,model.glsl)
]){
  gl.attachShader(program,s)
  gl.deleteShader(s)
}
gl.linkProgram(program)
if(!gl.getProgramParameter(program,gl.LINK_STATUS))
  throw Error(gl.getProgramInfoLog(program))
gl.useProgram(program)`
const frame=`const time=gl.getUniformLocation(program,"time")
const pointer=gl.getUniformLocation(program,"mouse")
if(model.feedback){
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
}
return (seconds,mouse)=>{
  gl.uniform1f(time,seconds)
  gl.uniform2fv(pointer,mouse)
  gl.drawArrays(gl.TRIANGLES,0,3)
  if(model.feedback)
    gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,512,512)
}`
const bridge=`const model=compile(source)
return {model,draw:createRenderer(canvas,model)}`
export function flowLessons(code,en){
  const text=(ko,english)=>en?english:ko
  const grammar=code.slice(code.indexOf("const id="),code.indexOf("const node="))
  const rules=code.slice(code.indexOf("const node="),code.indexOf("export function parse"))
  const parser=code.slice(code.indexOf("export function parse"),code.indexOf("function scalar"))
  const compiler=code.slice(code.indexOf("function scalar"))
  const stripes="osc 8 0.2 | out"
  const lesson=(name,intro,body,task,source="",base="")=>[name,name,intro,body,task,source,base]
  return [
    lesson(text("토큰 나누기","Tokens"),text("공백을 제거하고 숫자, 이름, | 기호를 분리합니다. mouse.x는 하나의 입력입니다.","Split numbers, names and pipes. Keep mouse.x as one input."),
      String.raw`export function parse(source){
  return source.match(/mouse\.[xy]|\w*[a-zA-Z_]\w*|\d+\.?\d*|\.\d+|\S/g)??[]
}`,text("0.2를 mouse.x로 바꿔 토큰을 확인하세요.","Replace 0.2 with mouse.x and inspect the tokens."),stripes),
    lesson(text("노드와 파이프","Nodes and pipes"),text("노드는 이름과 인자를 가집니다. many는 | 뒤의 노드를 모읍니다. 괄호 안에서는 곱셈이 덧셈보다 먼저 묶입니다.","Each node has a name and arguments. many collects nodes after pipes. Multiplication binds before addition inside parentheses."),
      rules+parser,text("rotate (time * 9)를 out 앞에 연결해 args를 확인하세요.","Insert rotate (time * 9) before out and inspect args."),stripes,grammar),
    lesson(text("Flow → GLSL","Flow → GLSL"),text("compile은 이름을 노드 번호에 연결합니다. emit은 노드마다 색상 함수 n0, n1 등을 생성합니다. 결과에서 graph와 glsl을 비교하세요.","compile resolves names to node numbers. emit creates a color function per node. Compare graph with glsl."),
      compiler.slice(compiler.indexOf("export function compile")),text("invert를 제거하고 함수와 노드 수를 비교하세요.","Remove invert and compare the functions and node counts."),"a = osc 8 0.2\na | invert | out",grammar+rules+parser+compiler.slice(0,compiler.indexOf("export function compile"))),
    lesson(text("WebGL 화면","WebGL canvas"),text("Flow 없이 WebGL 2 화면을 준비합니다. clearColor의 네 숫자는 0~1 사이의 빨강, 초록, 파랑, 불투명도입니다.","Start without Flow. clearColor takes red, green, blue and opacity from 0 to 1."),
      setup+`\nreturn ()=>{\n  gl.clearColor(0.05,0.65,0.45,1)\n  gl.clear(gl.COLOR_BUFFER_BIT)\n}`,text("빨강과 파랑의 값을 교환하세요.","Swap red and blue.")),
    lesson(text("픽셀 셰이더","Fragment shader"),text("정점 셰이더가 화면을 덮는 삼각형을 만듭니다. 픽셀 셰이더는 x 좌표에 따라 사인파의 밝기를 계산합니다.","A vertex shader covers the canvas with a triangle. A fragment shader computes brightness from x."),
      `model.glsl=\`${fragment}\`\n${pipeline}\nreturn ()=>gl.drawArrays(gl.TRIANGLES,0,3)`,text("x*8.을 x*4.로 바꿔 줄무늬 수를 비교하세요.","Change x*8. to x*4. and count the bands."),"",setup),
    lesson(text("시간과 프레임","Time and frames"),text("main.mjs가 직접 작성한 GLSL을 넘깁니다. 매 프레임 time과 mouse를 갱신합니다. feedback은 현재 화면을 다음 프레임의 입력으로 복사합니다.","main.mjs supplies handwritten GLSL. Update time and mouse each frame. Feedback copies the image for the next frame."),
      frame,text("seconds를 seconds*2로 바꾼 뒤 원래 속도로 되돌리세요.","Try seconds*2, then restore the original speed."),"",setup+"\n"+pipeline),
    lesson(text("컴파일러 연결","Connect the compiler"),text("직접 쓴 GLSL을 compile의 결과로 교체합니다. 엔진은 그대로입니다. 앞 단계의 움직이는 줄무늬와 비교하세요.","Replace handwritten GLSL with compiler output. Compare the moving stripes with the previous step."),
      bridge,text("osc 뒤의 8을 4로 바꾸고 | out 앞에 | palette ice를 추가하세요.","Change 8 to 4 and insert | palette ice before | out."),stripes),
    lesson(text("만화경과 마우스","Interactive kaleidoscope"),text("noise가 좌표를 흔들고 kaleid가 부채꼴을 반복합니다. 가로 마우스 위치를 왜곡 강도로 사용합니다.","Noise displaces coordinates and kaleid repeats a wedge. Horizontal pointer position controls distortion."),
      bridge,text("마우스를 움직여 보고 kaleid 8을 kaleid 5로 바꿔 보세요.","Move the pointer and change kaleid 8 to kaleid 5."),"field = noise 5 0.18\nosc 8 0.3 | distort field mouse.x\n  | kaleid 8 | rotate (time * 9)\n  | palette mint | out"),
    lesson(text("이전 프레임과 잔상","Feedback trails"),text("previous는 직전 화면입니다. 이전 화면을 회전하고 새 점을 조금씩 섞으면 점의 이동 경로가 남습니다.","previous samples the last frame. Rotate it and blend in a moving dot to leave a trail."),
      bridge,text("blend 비율을 0.09에서 0.3으로 바꿔 잔상의 길이를 비교하세요.","Compare trail length at blend ratios 0.09 and 0.3."),"dot = circle 0.045 | translate (cos(time) * 0.3) (sin(time * 2) * 0.3)\nprevious | rotate 1 | zoom 1.006 | blend dot 0.09 | out")
  ]
}

export function flowFiles(i,lessons,drafts){
  const files={}
  let firstLine
  function part(step,prefix,suffix=""){
    const base=lessons[step][6]
    if(base)prefix+=base+"\n"
    if(step===i)firstLine=prefix.split("\n").length
    return prefix+drafts[step]+"\n"+suffix
  }
  const language=i<33,engine=i>=33&&i<36
  const imports='import {match,map,many,or,lazy} from "./metafrog.mjs"\n'
  const parser=part(Math.min(i,32),imports)
  files["language.mjs"]=parser
  const renderer=language?"":part(Math.min(i,35),"export function createRenderer(canvas,model){\n","}\n")
  if(renderer)files["engine.mjs"]=renderer
  const body=language?`return {model:${i===32?"compile":"parse"}(source)}`:engine?
    `const model={glsl:${i===35?JSON.stringify(fragment):'""'}}\nreturn {model,draw:createRenderer(canvas,model)}`:drafts[i]
  const prefix=(engine?"":`import {${i<32?"parse":"compile"}} from "./language.mjs"\n`)+
    (language?"":`import {createRenderer} from "./engine.mjs"\n`)+"function run(source,canvas){\n"
  files["main.mjs"]=(i>=36?part(i,prefix):prefix+body+"\n")+`}
let canvas=document.querySelector("canvas")
const output=document.querySelector("#result")
let frame
document.querySelector("#run").onclick=()=>{
  cancelAnimationFrame(frame)
  const fresh=canvas.cloneNode(false)
  canvas.replaceWith(fresh)
  canvas=fresh
  canvas.hidden=true
  try{
    const {model,draw}=run(document.querySelector("#source")?.value,canvas)
    output.textContent=JSON.stringify(model.graph??model,null,2)+
      (!draw&&model.glsl?"\\n\\n"+model.glsl:"")
    if(!draw)return
    canvas.hidden=false
    let mouse=[.5,.5]
    canvas.onpointermove=e=>mouse=[e.offsetX/canvas.clientWidth,1-e.offsetY/canvas.clientHeight]
    const start=performance.now()
    function tick(now){
      draw((now-start)/1000,mouse)
      frame=requestAnimationFrame(tick)
    }
    tick(start)
  }catch(error){output.textContent=error.message}
}
`
  const worker=((engine?"":parser.slice(imports.length))+renderer).replace(/^export /gm,"")+body
  return {files,worker,firstLine}
}
