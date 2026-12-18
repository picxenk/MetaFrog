export function page(source,en){
  return `<!doctype html>
<meta charset="utf-8">
<title>Forth Shader</title>
<h1>Forth Shader</h1>
<textarea id="source" rows="3" cols="36">${source.replaceAll("&","&amp;").replaceAll("<","&lt;")}</textarea>
<button id="run">${en?"Run":"실행"}</button>
<pre id="result"></pre>
<canvas width="256" height="256" hidden style="width:256px;image-rendering:pixelated"></canvas>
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

export function main(base,body,graphics,loop){
  const indent=text=>text.split("\n").map(line=>"  "+line).join("\n")
  const prefix=`import { match, many, or, map } from "./metafrog.mjs"

const input=document.querySelector("#source")
const output=document.querySelector("#result")
const canvas=document.querySelector("canvas")
let animation

${graphics?display.toString()+"\n\n":""}${loop?render.toString()+"\n\n":""}function run(source){
${base?indent(base)+"\n\n":""}`
  const js=prefix+`${indent(body)}
}

document.querySelector("#run").onclick=()=>{
  cancelAnimationFrame(animation)
  canvas.hidden=true
  output.textContent=""
  try {
    const result=run(input.value)
    if(result) output.textContent=JSON.stringify(result.value,null,2)
  } catch(error){
    output.textContent=error.message
  }
}
`
  return {js,firstLine:prefix.split("\n").length}
}
