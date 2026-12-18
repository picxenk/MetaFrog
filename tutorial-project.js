export function page(source,en,logo=false,engineOnly=false){
  const title=logo?"LOGO":"Forth Shader"
  return `<!doctype html>
<meta charset="utf-8">
<title>${title}</title>
<h1>${title}</h1>
${engineOnly?"":`<textarea id="source" rows="3" cols="36">${source.replaceAll("&","&amp;").replaceAll("<","&lt;")}</textarea>`}
<button id="run">${en?"Run":"실행"}</button>
<pre id="result"></pre>
<canvas ${logo?'width="640" height="560" style="max-width:100%"':'width="256" height="256" style="width:256px;image-rendering:pixelated"'} hidden></canvas>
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

export function main(base,body,graphics,loop,logo=false,engineOnly=false){
  const indent=text=>text.split("\n").map(line=>"  "+line).join("\n")
  const turtle=logo&&graphics
  const prefix=engineOnly?`const canvas=document.querySelector("canvas")
function run(){
${base?indent(base)+"\n\n":""}`:`import { match, many, or, map${logo?", capture, lazy":""} } from "./metafrog.mjs"

const input=document.querySelector("#source")
const output=document.querySelector("#result")
const canvas=document.querySelector("canvas")
${logo?"":"let animation"}

${graphics&&!logo?display.toString()+"\n\n":""}${loop?render.toString()+"\n\n":""}function run(source){
${base?indent(base)+"\n\n":""}`
  const js=prefix+indent(body)+(engineOnly?`
}
document.querySelector("#run").onclick=()=>{
  canvas.hidden=false
  run()
}
`:`
}

document.querySelector("#run").onclick=()=>{
  ${logo?"":"cancelAnimationFrame(animation)"}
  canvas.hidden=true
  output.textContent=""
  try {
    const result=run(input.value)
    ${turtle?`canvas.hidden=!result.ok
    `:""}if(result) output.textContent=JSON.stringify(result.ok?result.value:result,null,2)
  } catch(error){
    output.textContent=error.message
  }
}
`)
  return {js,firstLine:prefix.split("\n").length}
}
