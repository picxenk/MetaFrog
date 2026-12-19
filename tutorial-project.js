export function page(source,en,logo=false,engineOnly=false,flow=false){
  const title=flow?"Flow":logo?"LOGO":"Forth Shader"
  return `<!doctype html>
<meta charset="utf-8">
<title>${title}</title>
<h1>${title}</h1>
${engineOnly?"":`<textarea id="source" rows="3" cols="36">${source.replaceAll("&","&amp;").replaceAll("<","&lt;")}</textarea>`}
<button id="run">${en?"Run":"실행"}</button>
<canvas ${flow?'width="512" height="512" style="max-width:100%"':logo?'width="640" height="560" style="max-width:100%"':'width="256" height="256" style="width:256px;image-rendering:pixelated"'} hidden></canvas>
<pre id="result"></pre>
<script type="module" src="./main.mjs"></script>`
}

function display(size,pixels){
  canvas.hidden=false
  canvas.width=canvas.height=size
  const ctx=canvas.getContext("2d")
  ctx.putImageData(new ImageData(pixels,size,size),0,0)
}

function render(pixel,animated=false){
  let t=0
  function frame(){
    const pixels=new Uint8ClampedArray(256*256*4)
    for(let y=0;y<256;y++){
      for(let x=0;x<256;x++){
        const light=pixel(x,y,t)
        pixels.set([light,light,light,255],(y*256+x)*4)
      }
    }
    display(256,pixels)
    if(animated){
      t++
      animation=requestAnimationFrame(frame)
    }
  }
  frame()
}

export function prepareForth(lessons,en){
  const language=lessons[22]
  language[2]+=en?" createForth returns the program, stack and operations. main.mjs calls execute(program) to test them.":" createForth는 프로그램, 스택, 연산을 묶어 반환합니다. main.mjs에서 execute(program)을 호출해 언어를 테스트합니다."
  language[3]=language[3].split("\nexecute(program)")[0]+"\nreturn {program,execute,s,pop,moves,ops}"
  const pixel=lessons[27][3].split("\nreturn render")[0]
  for(const lesson of lessons.slice(26)){
    lesson[6]="const {program,execute,s,pop,moves,ops}=createForth(source)"
    if(lesson===lessons[28]||lesson===lessons[29])lesson[6]+="\n"+pixel
  }
}

export function forthFiles(i,lessons,drafts){
  const indent=text=>text.split("\n").map(line=>"  "+line).join("\n")
  const files={}
  let firstLine
  function section(step,prefix){
    const base=lessons[step][6]
    if(base)prefix+=indent(base)+"\n\n"
    if(step===i)firstLine=prefix.split("\n").length
    return prefix+indent(drafts[step])+"\n}\n"
  }
  const engine=i>=23&&i<=25
  const imports=`import {match,many,or,map} from "./metafrog.mjs"\n\n`
  const language=section(Math.min(i,22),imports+"export function createForth(source){\n")
  files["language.mjs"]=language
  if(i>=23){
    const helpers=display.toString()+(i>=25?"\n\n"+render.toString():"")
    files["engine.mjs"]=section(Math.min(i,25),`const canvas=document.querySelector("canvas")
let animation
export function stop(){ cancelAnimationFrame(animation) }

${helpers}
${i>=25?"export {render}\n":""}
export function demo(){
`)
  }
  const start=(engine?"":`import {createForth} from "./language.mjs"\n`)+
    (i<23?"":`import {${engine?"demo":"render"},stop} from "./engine.mjs"\n`)+`
const output=document.querySelector("#result")
const canvas=document.querySelector("canvas")
`
  const test=i===22?`const {program,execute,s}=createForth(source)
execute(program)
return {ok:true,value:s}`:"return createForth(source)"
  const prefix=start+"function run(source){\n"
  const main=engine?start:i<23?prefix+indent(test)+"\n}\n":section(i,prefix)
  files["main.mjs"]=main+`

document.querySelector("#run").onclick=()=>{
  ${i>=23?"stop()":""}
  canvas.hidden=true
  output.textContent=""
  try {
    const result=${engine?"demo()":'run(document.querySelector("#source").value)'}
    if(result) output.textContent=JSON.stringify(result.value,null,2)
  } catch(error){
    output.textContent=error.message
  }
}
`
  const worker=engine?drafts[i]:language.slice(imports.length+"export ".length)+
    (i<23?test:lessons[i][6]+"\n"+drafts[i])
  return {files,firstLine,worker}
}
