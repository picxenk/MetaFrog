const context=`const ctx=canvas.getContext("2d")
ctx.clearRect(0,0,640,560)
ctx.strokeStyle="#187466"
ctx.lineWidth=3`
const state=`let x=320, y=280, angle=0`
const movement=`function forward(n){
  ctx.beginPath()
  ctx.moveTo(x,y)
  x+=Math.sin(angle)*n
  y-=Math.cos(angle)*n
  ctx.lineTo(x,y)
  ctx.stroke()
}
function right(degrees){
  angle+=degrees*Math.PI/180
}`

export function addTurtle(lessons,en){
  for(const lesson of lessons.slice(12,14)){
    lesson[6]=""
    lesson[3]=`const parsed=parse(source)
if(!parsed.ok) return parsed
const {forward,right}=createTurtle(canvas)
`+lesson[3].slice(lesson[3].indexOf("function execute"))
  }
  lessons[12][2]=en?"Replace the JavaScript loop with LOGO. execute reads each node and calls the same forward and right functions from step 07. Compare the two squares.":"이제 LOGO가 JavaScript 반복문을 대신합니다. execute가 명령 트리를 읽고 07단계에서 만든 forward와 right를 호출합니다. 두 단계의 사각형이 같은지 비교하세요."
  lessons.splice(12,0,
    [en?"Canvas lines":"Canvas에 선 그리기",en?"Draw a line with JavaScript":"JavaScript로 선 그리기",
    en?"Canvas starts at the top left. moveTo sets the starting point, lineTo adds a segment and stroke paints it.":"LOGO 없이 Canvas부터 준비합니다. 왼쪽 위가 (0, 0)입니다. moveTo로 시작점을 잡고 lineTo로 경로를 추가한 뒤 stroke로 선을 그립니다.",
    `${context}
ctx.beginPath()
ctx.moveTo(320,280)
ctx.lineTo(320,180)
ctx.stroke()`,
    en?"Add ctx.lineTo(420,180) before stroke.":"stroke 앞에 ctx.lineTo(420,180)을 추가해 선을 오른쪽으로 꺾어 보세요."],
    [en?"Position and heading":"위치와 방향",en?"Calculate the next point":"거북이의 다음 위치 계산하기",
    en?"Zero points up. Canvas y increases downwards, so subtract the vertical component. Convert degrees to radians for sin and cos.":"중앙에서 위를 바라보는 방향이 0도입니다. 오른쪽으로 돌수록 각도가 증가합니다. sin과 cos에는 라디안을 넣고, 아래로 증가하는 y에서는 세로 이동량을 뺍니다.",
    `${state}
angle=45*Math.PI/180
const distance=100
ctx.beginPath()
ctx.moveTo(x,y)
x+=Math.sin(angle)*distance
y-=Math.cos(angle)*distance
ctx.lineTo(x,y)
ctx.stroke()`,
    en?"Compare 0, 90 and 180 degrees.":"45를 0, 90, 180으로 바꾸며 선의 방향을 확인하세요.","",context],
    [en?"Turtle functions":"전진과 회전 함수",en?"Draw a square with a JavaScript loop":"JavaScript 반복문으로 사각형 그리기",
    en?"forward draws a segment and updates the position. right only changes the heading. Four quarter turns bring the turtle home.":"forward는 선을 그리며 위치를 갱신하고 right는 방향만 바꿉니다. 두 함수를 네 번씩 호출해 출발점으로 돌아옵니다.",
    movement+`\nreturn {forward,right}`,
    en?"main.mjs calls forward(100) and right(90) four times. Try doubling the distance inside forward, then restore it.":"main.mjs가 forward(100)과 right(90)를 네 번 호출합니다. forward에서 거리를 두 배로 바꿔 보고 원래대로 되돌리세요.","",context+"\n"+state])
}

export function logoFiles(i,lessons,drafts){
  const language=i<12,engine=i>=12&&i<15
  const indent=text=>text.split("\n").map(line=>"  "+line).join("\n")
  const files={}
  let firstLine
  function module(step,file,signature,imports=""){
    const base=lessons[step][6]
    const prefix=imports+`export function ${signature}{\n`+(base?indent(base)+"\n\n":"")
    files[file]=prefix+indent(drafts[step])+"\n}\n"
    if(i===step)firstLine=prefix.split("\n").length
    return files[file].slice(imports.length+"export ".length)
  }
  const parser=module(Math.min(i,11),"language.mjs","parse(source)",`import {match,many,or,map,capture,lazy} from "./metafrog.mjs"\n\n`)
  const turtle=language?"":module(Math.min(i,14),"engine.mjs","createTurtle(canvas)")
  const body=language?"return parse(source)":!engine?drafts[i]:i<14?"createTurtle(canvas)":`const {forward,right}=createTurtle(canvas)
for(let i=0;i<4;i++){
  forward(100)
  right(90)
}`
  const prefix=(engine?"":`import {parse} from "./language.mjs"\n`)+(language?"":`import {createTurtle} from "./engine.mjs"\n`)+`
const canvas=document.querySelector("canvas")
const output=document.querySelector("#result")
function run(${engine?"":"source"}){
`
  if(!language&&!engine)firstLine=prefix.split("\n").length
  files["main.mjs"]=prefix+indent(body)+`
}
document.querySelector("#run").onclick=()=>{
  canvas.hidden=true
  output.textContent=""
  try {
    const result=run(${engine?"":'document.querySelector("#source").value'})
    ${language?"":engine?"canvas.hidden=false":"canvas.hidden=!result.ok"}
    if(result) output.textContent=JSON.stringify(result.ok?result.value:result,null,2)
  } catch(error){
    output.textContent=error.message
  }
}
`
  return {files,firstLine,worker:(engine?"":parser)+turtle+body}
}
