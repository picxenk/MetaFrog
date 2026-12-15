import {match,map,many,or} from "../../src/index.js"

// Unary messages precede binary messages, which associate left to right.
export function run(source){
  const number=map(/\d+/,Number)
  const unary=map([number,many(/[a-z]\w*/)],([receiver,messages])=>
    ({receiver,messages}))
  const expr=[unary,many([or("+","-","*","/"),unary])]
  const parsed=match([expr,many([".",expr]),or(".",[])],source.match(/\w+|\S/g)??[])
  if(!parsed.ok)throw Error(`토큰 ${parsed.at+1}: 숫자와 메시지를 확인하세요.`)
  const methods={
    squared:x=>x*x, sqrt:Math.sqrt, doubled:x=>2*x, negated:x=>-x,
    abs:Math.abs, odd:x=>x%2!==0, even:x=>x%2===0,
    "+":(x,y)=>x+y,"-":(x,y)=>x-y,"*":(x,y)=>x*y,"/":(x,y)=>x/y
  }
  const lines=[]
  function send(x,msg,y){
    if(typeof x!=="number"||!Object.hasOwn(methods,msg)||
       (y!==undefined&&typeof y!=="number"))throw Error(`메시지를 처리할 수 없어요: ${msg}`)
    const result=methods[msg](x,y)
    lines.push(`${x} ${msg}${y===undefined?"":" "+y} → ${result}`)
    return result
  }
  const value=({receiver,messages})=>messages.reduce((x,msg)=>send(x,msg),receiver)
  const [first,rest]=parsed.value
  for(const [head,tail] of [first,...rest.map(x=>x[1])]){
    const answer=tail.reduce((x,[msg,arg])=>send(x,msg,value(arg)),value(head))
    lines.push(`결과: ${answer}\n`)
  }
  return {text:lines.join("\n")}
}
