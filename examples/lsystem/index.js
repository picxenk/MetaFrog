import {match,map,many} from "../../src/index.js"

export function run(source){
  const number=map(/\d+/,Number)
  const symbols=/[A-Z+\-[\]]+/
  const grammar=["axiom",symbols,"angle",number,"steps",number,many([/[A-Z]/,"->",symbols])]
  const parsed=match(grammar,source.trim().split(/\s+/))
  if(!parsed.ok)throw Error("axiom, angle, steps와 규칙 사이에 공백을 넣어 주세요.")
  const [,seed,,angle,,steps,defs]=parsed.value
  if(steps>12||!Number.isFinite(angle))throw Error("세대는 12 이하, 각도는 유한한 숫자로 설정하세요.")
  const rules=new Map(defs.map(([a,,b])=>[a,b]))
  let word=seed
  for(let i=0;i<steps;i++){
    let next=""
    for(const c of word){
      next+=rules.get(c)??c
      if(next.length>60000)throw Error("세대 수를 줄여 주세요.")
    }
    word=next
  }
  let x=0,y=0,a=0
  const stack=[],segments=[]
  for(const c of word){
    if(c==="F"){
      const from=[x,y]
      x+=Math.sin(a);y-=Math.cos(a)
      segments.push([...from,x,y])
    }
    if(c==="+")a+=angle*Math.PI/180
    if(c==="-")a-=angle*Math.PI/180
    if(c==="[")stack.push([x,y,a])
    if(c==="]"){
      if(!stack.length)throw Error("여는 괄호가 없습니다.")
      ;[x,y,a]=stack.pop()
    }
  }
  if(stack.length)throw Error("닫는 괄호가 없습니다.")
  return {segments,text:`${steps}세대 · 기호 ${word.length}개 · 선분 ${segments.length}개`}
}
