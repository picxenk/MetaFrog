import * as api from "./src/index.js"
onmessage=({data})=>{
  try{
    if(data.flow){
      const canvas=data.graphic?new OffscreenCanvas(512,512):null
      const env={...api,canvas,source:data.source}
      const {model,draw}=Function(...Object.keys(env),`"use strict";\n${data.code}`)(...Object.values(env))
      if(!draw){
        const text=model.glsl?JSON.stringify(model.graph,null,2)+"\n\n"+model.glsl:JSON.stringify(model,null,2)
        postMessage({ok:true,text})
        return
      }
      let seconds=0
      function frame(mouse){
        draw(seconds,mouse)
        const image=canvas.transferToImageBitmap()
        postMessage({image,graph:model.graph},[image])
        seconds+=.045
      }
      onmessage=({data})=>{
        try{frame(data.mouse)}catch(error){postMessage({error:String(error)})}
      }
      frame([.5,.5])
      return
    }
    function display(size,pixels){
      postMessage({pixels,size,time:0},[pixels.buffer])
      return render
    }
    function render(pixel,animated=false){
      let time=0
      function frame(){
        const pixels=new Uint8ClampedArray(256*256*4)
        for(let i=0;i<65536;i++){
          const v=pixel(i%256,i>>8,time)
          pixels[4*i]=pixels[4*i+1]=pixels[4*i+2]=v
          pixels[4*i+3]=255
        }
        postMessage({pixels,time,animated},[pixels.buffer])
      }
      frame()
      onmessage=({data})=>{
        try{
          if(data.next){time++;frame();return}
          const {x,y}=data,log=[]
          const light=pixel(x,y,time,log)
          postMessage({info:`X ${x} · Y ${y} · T ${time} · 밝기 ${light}\n`+
            `RGBA [${light}, ${light}, ${light}, 255] · offset ${(y*256+x)*4}\n`+
            log.map(([w,...s])=>`${w}  →  [${s.join(", ")}]`).join("\n")})
        }catch(e){postMessage({error:String(e)})}
      }
      return render
    }
    const env=data.engineOnly?{}:{...api,source:data.source,render,display}
    if(data.turtle)env.canvas=new OffscreenCanvas(640,560)
    const value=Function(...Object.keys(env),`"use strict";\n${data.code}`)(...Object.values(env))
    const result=data.engineOnly?{ok:true}:value
    if(result===render)return
    if(typeof result?.ok!=="boolean")throw Error("return match(패턴, 입력)으로 결과를 반환하세요.")
    const bitmap=env.canvas?.transferToImageBitmap()
    postMessage({bitmap,text:JSON.stringify(result,(_,v)=>v===undefined?"undefined":v,2),ok:result.ok},bitmap?[bitmap]:[])
  }catch(e){postMessage({error:String(e)})}
}
