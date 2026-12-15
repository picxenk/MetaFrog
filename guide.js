import {projects,draw} from "./logo.js"
import {forth} from "./forth.js"
import { basics } from "./basics.js"
const url=new URL(location.href)
const lang=url.searchParams.get("lang")||localStorage.getItem("language")||"ko"
const en=lang==="en"
const english=en?await import("./english.js"):null
if(en)await english.translatePage()
const local=text=>en?english.translateCode(text):text
const language=document.querySelector("#language")
language.value=en?"en":"ko"
language.onchange=()=>{
  const destination=new URL(location.href)
  destination.searchParams.set("lang",language.value)
  localStorage.setItem("language",language.value)
  sessionStorage.setItem("switchStep",String(index))
  location.assign(destination)
}
const lessons=[...basics]
lessons.push(...projects,...forth)
if(en)english.translateLessons(lessons)
const $=s=>document.querySelector(s)
const source=$("#source"),canvas=$("main canvas"),toggle=$("#toggle")
const sources=lessons.map(l=>l[5]??"")
const code=$(".edit textarea"), paint=$("#paint"),badge=$("#badge")
function view(graphic=false,available=false){
  canvas.hidden=!graphic
  $("#result").hidden=graphic
  toggle.hidden=!available
  toggle.textContent=en?(graphic?"View AST":"Picture"):(graphic?"AST 보기":"그림 보기")
}
let paused=false,frameTimer
toggle.onclick=()=>{
  if(index<14)return view(canvas.hidden,true)
  paused=!paused
  toggle.textContent=en?(paused?"Play":"Pause"):(paused?"재생":"일시정지")
  if(!paused){$("#trace").hidden=true;advance()}
}
canvas.onclick=e=>{
  if(index<21 || !worker)return
  if(!toggle.hidden && !paused)toggle.click()
  const r=canvas.getBoundingClientRect()
  worker.postMessage({x:Math.floor((e.clientX-r.left)*256/r.width),y:Math.floor((e.clientY-r.top)*256/r.height)})
}
const drafts=lessons.map(l=>l[3])
let index=Number(sessionStorage.getItem("switchStep"))||0,worker,timer
sessionStorage.removeItem("switchStep")
const done=new Set(JSON.parse(localStorage.getItem("steps")||"[]"))
function highlight(el,text,out=false){
  el.replaceChildren()
  for(const line of text.split("\n")){
    const row=document.createElement("div")
    for(const t of line.match(/\/\/.*|"(?:\\.|[^"\\])*"|\/[^/]+\/|\w+|\s+|./gu)||[" "]){
      const s=document.createElement("span")
      s.textContent=t
      const colors=out?["#727883","#107e58","#a64c21","#285dbe"]:["#9299a7","#acd990","#ce9aff","#82cfff"]
      s.style.color=t.startsWith("//")?colors[0]:/^["/]/.test(t)?colors[1]:/^(const|return|true|false|\d+)$/.test(t)?colors[2]:/^(match|map|lazy|not|capture|many|or)$/.test(t)?colors[3]:""
      row.append(s)
    }
    el.append(row)
  }
}
function stop(){
  worker?.terminate();clearTimeout(timer);clearTimeout(frameTimer)
  $("#trace").hidden=true
}
function advance(){
  clearTimeout(frameTimer)
  frameTimer=setTimeout(()=>{
    if(paused)return
    worker.postMessage({next:true})
    timer=setTimeout(()=>worker.onerror({message:"실행 시간 초과"}),3000)
  },45)
}
function run(){
  stop()
  paused=false
  worker=new Worker("worker.js",{type:"module"})
  function finish({error,text,ok,commands}){
    stop()
    const graphic=ok && index>=12 && index<14
    view(graphic,graphic)
    if(graphic)draw(canvas,commands)
    badge.className=ok?"":"bad"
    badge.textContent=en?(error?"Error":ok?"✓ Match":"No match"):(error?"오류":ok?"✓ 매칭 성공":"불일치")
    if(error)error=local(error)
    if(!error && index>=14)$("#result").textContent=text
    else highlight($("#result"),error||text,true)
  }
  worker.onmessage=({data})=>{
    if(data.info){
      $("#trace").hidden=false
      $("#trace").textContent=local(data.info)
      return
    }
    if(!data.pixels)return finish(data)
    clearTimeout(timer)
    canvas.width=canvas.height=256
    canvas.classList.add("shader")
    canvas.getContext("2d").putImageData(new ImageData(data.pixels,256,256),0,0)
    view(true,data.animated)
    toggle.textContent=en?(paused?"Play":"Pause"):(paused?"재생":"일시정지")
    badge.className=""
    badge.textContent=`T ${data.time}`
    if(data.animated&&!paused)advance()
  }
  worker.onerror=e=>finish({error:e.message||"실행 오류"})
  timer=setTimeout(()=>finish({error:"실행 시간 초과"}),2000)
  worker.postMessage({code:$("#base").textContent+"\n"+code.value,source:source.value})
}
let start,end
const select=$(".layout:not(#examples) select")
function progress(){
  const count=[...done].filter(i=>i>=start&&i<end).length
  $("progress").max=end-start
  $("progress").value=count
  $("#count").textContent=`${count} / ${end-start} ${en?"done":"완료"}`
  document.querySelectorAll("nav button").forEach((b,i)=>{
    b.hidden=i<start||i>=end
    b.className=i===index?"active":""
    b.firstChild.textContent=done.has(i)?"✓":i-start+1
  })
}
function show(i){
  index=i
  canvas.classList.remove("shader")
  canvas.width=640;canvas.height=560
  $("label[for=source]").textContent=(i>=14?"Forth":"LOGO")+(en?" program":" 프로그램")
  const [,title,intro,,task]=lessons[i]
  $("#logo").hidden=i<8
  $("main").classList.toggle("project",i>=8)
  $("#base").textContent=lessons[i][6]??""
  $("#logo details").hidden=!$("#base").textContent
  $("#logo details").open=false
  source.value=sources[i]
  view()
  $("#step").textContent=`${select.value.toUpperCase()} · STEP ${String(i-start+1).padStart(2,"0")} / ${String(end-start).padStart(2,"0")}`
  $("main h1").textContent=title
  $("#intro").textContent=intro
  $("#task").textContent=task
  $("#prev").disabled=i===start
  $("#next").textContent=en?(i===end-1?"Finish course ✓":"Next →"):(i===end-1?"과정 마치기　✓":"다음 단계　→")
  code.value=drafts[i]
  highlight(paint,code.value)
  code.scrollTop=code.scrollLeft=paint.scrollTop=paint.scrollLeft=0
  progress()
  run()
  $("nav .active").scrollIntoView({block:"nearest",inline:"nearest"})
  window.scrollTo(0,0)
}
lessons.forEach(([title],i)=>{
  const b=document.createElement("button")
  b.append(document.createElement("span"),title)
  b.onclick=()=>show(i)
  $("nav").append(b)
})
source.oninput=code.oninput=()=>{
  stop()
  view()
  sources[index]=source.value
  highlight(paint,drafts[index]=code.value)
  badge.textContent=en?"Ready":"실행 전"
  badge.className=""
  $("#result").textContent=""
}
code.onscroll=()=>{paint.scrollTop=code.scrollTop;paint.scrollLeft=code.scrollLeft}
code.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();run()}}
$("#run").onclick=run
$("#reset").onclick=()=>{drafts[index]=lessons[index][3];sources[index]=lessons[index][5]??"";show(index)}
$("#prev").onclick=()=>show(index-1)
$("#next").onclick=()=>{
  done.add(index)
  localStorage.setItem("steps",JSON.stringify([...done]))
  if(index!==end-1)return show(index+1)
  progress()
  $("dialog h2").textContent=select.selectedOptions[0].text+" · "+$("#count").textContent
  $("#list").textContent=en?"Use the course menu to explore another project.":"상단의 과정 선택 메뉴에서 다른 학습 과정으로 이동할 수 있습니다."
  $("dialog").showModal()
}
$("#docs").onclick=()=>{
  $("dialog h2").textContent=en?"API reference":"API 레퍼런스"
  $("#list").replaceChildren($("#cheatsheet").content.cloneNode(true))
  $("dialog").showModal()
  $("dialog").scrollTop=0
}
$("#close").onclick=()=>$("dialog").close()
function course(){
  const setup=location.hash==="#setup"
  const about=!location.hash||location.hash==="#about"
  const reading=location.hash==="#reading"
  $("#reading").hidden=!reading
  $("#readingTab").setAttribute("aria-current",reading?"page":"false")
  $("#about").hidden=!about
  $("#aboutTab").setAttribute("aria-current",about?"page":"false")
  const examples=location.hash.startsWith("#examples")
  const guide=!(about||reading||setup||examples)
  $(".layout:not(#examples)").hidden=!guide
  $("#examples").hidden=!examples
  $("#examplesTab").setAttribute("aria-current",examples?"page":"false")
  $("#setup").hidden=!setup
  $("#setupTab").setAttribute("aria-current",setup?"page":"false")
  $("#guideTab").setAttribute("aria-current",guide?"page":"false")
  document.title="MetaFrog · "+$(".tabs [aria-current=page]").textContent
  $("#examples iframe").removeAttribute("src")
  if(!guide){
    stop()
    if(examples)showExample(location.hash.split("/")[1])
    window.scrollTo(0,0)
    return
  }
  select.value=["logo","forth"].includes(location.hash.slice(1))?location.hash.slice(1):"basic"
  $("#guideTab").hash=select.value
  const previous=index
  ;[start,end]=[[0,8],[8,14],[14,lessons.length]][select.selectedIndex]
  show(previous>=start&&previous<end?previous:start)
}
select.onchange=()=>location.hash=select.value
window.onhashchange=course
const apps={
  logo:["LOGO","거북이로 꽃 그리기","FD는 전진, RT는 시계 방향 회전을 지정합니다. 바깥 반복 횟수와 회전 각도를 바꿔 꽃잎 수를 조절하세요.","logo/06-flower"],
  forth:["Forth","움직이는 픽셀 셰이더","X와 Y는 픽셀 좌표를, T는 시간을 나타냅니다. 입력을 X Y XOR로 바꾸면 비트 연산으로 만든 무늬가 나타납니다.","forth/10-animation"],
  prolog:["Prolog","가족 관계 추론하기","소문자로 시작하는 이름은 상수, 대문자로 시작하는 이름은 변수입니다. 추론기는 사실과 규칙을 조합해 질의를 만족하는 값을 찾습니다. 마지막 줄을 ?- ancestor(X, sol). 로 바꿔 보세요.",null,
`parent(min, jin).
parent(jin, sol).
parent(min, hana).
ancestor(X, Y) :- parent(X, Y).
ancestor(X, Y) :- parent(X, Z), ancestor(Z, Y).

?- ancestor(min, Who).`],
  picotalk:["Picotalk","숫자 객체에 메시지 보내기","Picotalk은 메시지 전달을 중심으로 설계한 소규모 Smalltalk 방언입니다. squared, sqrt, doubled, negated, abs, odd, even을 먼저 처리하고 사칙연산은 왼쪽부터 처리합니다. 마침표로 식을 구분하세요.",null,
`5 squared doubled.
2 + 3 * 4.
9 sqrt odd.`],
  lsystem:["L-system","규칙으로 나무 키우기","각 세대에서 기호를 동시에 치환합니다. F는 전진, +와 -는 회전, [와 ]는 위치와 방향의 저장 및 복원에 사용합니다. angle과 steps를 바꿔 보세요.",null,
`axiom X
angle 25
steps 5

X -> F+[[X]-X]-F[-FX]+X
F -> FF`],
  flow:["Flow","텍스트로 연결하는 비주얼 노드","소스와 효과를 | 로 연결하세요. 예제를 선택하거나 코드를 고치면 노드 그래프와 영상이 실시간으로 갱신됩니다.","flow/index"]
}
if(en)english.translateApps(apps)
for(const [id,[name]] of Object.entries(apps)){
  const link=document.createElement("a")
  link.href="#examples/"+id
  link.textContent=name
  $("#files").append(link)
}
function garden(segments){
  const el=$("#garden"),ctx=el.getContext("2d")
  el.hidden=false
  ctx.clearRect(0,0,900,520)
  let l=0,r=0,t=0,b=0
  for(const [,,x,y] of segments){
    l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
  }
  const k=Math.min(840/(r-l||1),460/(b-t||1))
  ctx.save()
  ctx.translate(450-(r+l)*k/2,260-(b+t)*k/2)
  ctx.strokeStyle="#207e51";ctx.lineWidth=1.6
  ctx.beginPath()
  for(const [x,y,u,v] of segments){
    ctx.moveTo(x*k,y*k);ctx.lineTo(u*k,v*k)
  }
  ctx.stroke();ctx.restore()
}
async function showExample(id){
  if(!Object.hasOwn(apps,id))id="logo"
  const [name,title,intro,page,sample]=apps[id]
  const path=`examples/${page||id+"/index"}.js`
  for(const link of document.querySelectorAll("#files a"))link.classList.toggle("active",link.hash==="#examples/"+id)
  $(".example label").textContent=name
  $(".example h1").textContent=title
  $(".example p").textContent=intro
  $(".example code").textContent=path
  $(".example .bar a").href=path
  $(".example details").open=false
  const frame=$("#examples iframe"),output=$("#console"),form=$("#appForm")
  frame.hidden=!page
  frame.classList.toggle("flowFrame",id==="flow")
  output.hidden=form.hidden=!!page
  $("#garden").hidden=true
  frame.onload=en&&page&&id!=="flow"?()=>english.translateDemo(frame.contentDocument,id):null
  if(page)frame.src=`examples/${page}.html?lang=${en?"en":"ko"}`
  else{
    const input=$("#program")
    input.defaultValue=input.value=sample
    function evaluate(){
      stop()
      $("#garden").hidden=true
      output.textContent=en?"Running…":"실행 중…"
      worker=new Worker("example-worker.js",{type:"module"})
      worker.onmessage=({data})=>{
        stop()
        output.textContent=local(data.text)
        if(data.segments)garden(data.segments)
      }
      worker.onerror=e=>{stop();output.textContent=e.message}
      timer=setTimeout(()=>{stop();output.textContent=local("실행 시간 초과")},2000)
      worker.postMessage({path,source:input.value})
    }
    form.onsubmit=e=>{e.preventDefault();evaluate()}
    form.onreset=e=>{e.preventDefault();input.value=sample;evaluate()}
    evaluate()
  }
  const route=location.hash
  $("#listing").textContent=en?"Loading…":"불러오는 중…"
  try{
    const res=await fetch(path)
    if(!res.ok)throw Error(res.status)
    const js=await res.text()
    if(route===location.hash){
      highlight($("#listing"),en?english.listing(id,js):js)
      $("#listing").scrollTop=0
    }
  }catch(e){if(route===location.hash)$("#listing").textContent=String(e)}
}
course()
