import * as api from "./src/index.js"
onmessage=({data})=>{
  try{
    const commands=[]
    const emit=op=>n=>{
      if(commands.length>=10000 || !Number.isFinite(n) || Math.abs(n)>1e6)throw Error("그리기 범위 초과")
      commands.push([op,n])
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
    const env={...api,source:data.source,forward:emit("move"),right:emit("turn"),render,display}
    const result=Function(...Object.keys(env),`"use strict";\n${data.code}`)(...Object.values(env))
    if(result===render)return
    if(typeof result?.ok!=="boolean")throw Error("return match(패턴, 입력)으로 결과를 반환하세요.")
    postMessage({commands,text:JSON.stringify(result,(_,v)=>v===undefined?"undefined":v,2),ok:result.ok})
  }catch(e){postMessage({error:String(e)})}
}
