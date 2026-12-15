import {match, map, many, or, lazy} from "../../src/index.js"

const id=/[a-zA-Z_]\w*/
const number=map(/(?:\d+\.?\d*|\.\d+)/,Number)
const expr=lazy(()=>sum)
const atom=lazy(()=>or(number,
  map([or("sin","cos","abs"),"(",expr,")"],([fn,,arg])=>({fn,arg})),
  map(["(",expr,")"],x=>x[1]),
  map(["-",atom],x=>({fn:"-",arg:x[1]})),
  or("mouse.x","mouse.y",id)))
const binary=(p,...ops)=>map([p,many([or(...ops),p])],([first,tail])=>
  tail.reduce((left,[op,right])=>({op,left,right}),first))
const sum=binary(binary(atom,"*","/"),"+","-")
const node=map([id,many(atom)],([name,args])=>({name,args}))
const pipeline=map([node,many(["|",node])],([head,tail])=>[head,...tail.map(x=>x[1])])
const line=or(map([id,"=",pipeline],([name,,nodes])=>({name,nodes})),
  map(pipeline,nodes=>({nodes})))

export function parse(source){
  if(source.length>4000)throw Error("입력을 4000자 이내로 줄여 주세요.")
  return source.replace(/#.*/g,"").replace(/\s*\n\s*\|/g," |")
    .split(/\n|;/).filter(x=>x.trim()).map(text=>{
      const tokens=text.match(/mouse\.[xy]|\w*[a-zA-Z_]\w*|\d+\.?\d*|\.\d+|\S/g)??[]
      const result=match(line,tokens)
      if(!result.ok)throw Error(`구문 확인: ${text.trim()} · ${tokens[result.at]??"끝"} 부근`)
      return result.value
    })
}

function scalar(x){
  if(typeof x==="number"){
    if(x>1e6)throw Error("입력할 수 있는 최댓값은 1,000,000입니다.")
    return Number.isInteger(x)?x+".0":String(x)
  }
  if(["time","mouse.x","mouse.y"].includes(x))return x
  if(x?.fn)return `${x.fn}(${scalar(x.arg)})`
  if(x?.op)return `(${scalar(x.left)} ${x.op} ${scalar(x.right)})`
  throw Error(`숫자 또는 time, mouse.x, mouse.y가 필요해요: ${x}`)
}

const header=`#version 300 es
precision highp float;
uniform float time;
uniform vec2 mouse;
uniform sampler2D history;
out vec4 color;
float hash(vec2 p){
  vec3 q=fract(p.xyx*0.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise2(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec2 rotate2(vec2 p,float deg){
  float a=radians(deg);
  return mat2(cos(a),-sin(a),sin(a),cos(a))*p;
}
vec2 fold(vec2 p,float n){
  float k=6.283185/max(1.,n);
  float a=abs(mod(atan(p.y,p.x)+k*.5,k)-k*.5);
  return length(p)*vec2(cos(a),sin(a));
}
`
const palettes={
  mint:["0.015,0.08,0.16","0.03,0.72,0.53","0.95,1.,0.68"],
  dusk:["0.07,0.03,0.21","0.69,0.15,0.58","1.,0.84,0.43"],
  ice:["0.01,0.02,0.12","0.12,0.41,0.98","0.85,1.,1."]
}
export function compile(source){
  const ast=parse(source), graph=[], refs=new Map(), functions=[]
  let output
  function emit(name,inputs,body){
    const index=graph.length
    if(index>=48)throw Error("노드 수는 최대 48개입니다.")
    const cost=1+inputs.reduce((n,i)=>n+graph[i].cost,0)
    if(cost>128)throw Error("중복된 연결을 줄여 주세요.")
    graph.push({name,inputs,cost})
    functions.push(`vec3 n${index}(vec2 p){ return ${body}; }`)
    return index
  }
  function reference(key){
    if(key==="previous"&&!refs.has(key))refs.set(key,emit(key,[],"texture(history,p+0.5).rgb"))
    if(!refs.has(key))throw Error(`먼저 정의할 노드: ${key}`)
    return refs.get(key)
  }
  for(const statement of ast){
    let current
    for(const {name,args} of statement.nodes){
      if(output!==undefined)throw Error("out은 마지막에 한 번만 사용하세요.")
      const start=current===undefined
      const inputs=start?[]:[current]
      const sample=(p="p")=>`n${current}(${p})`
      const count=(min,max=min)=>{
        if(args.length<min||args.length>max)throw Error(`${name}: 인자 ${min===max?min:min+"~"+max}개가 필요합니다.`)
      }
      const arg=(i,def)=>`(${scalar(args[i]??def)})`
      let body
      if(start){
        if(refs.has(name)||name==="previous"){count(0);current=reference(name);continue}
        switch(name){
          case "noise":count(0,2);body=`vec3(noise2(p*${arg(0,4)}+time*${arg(1,0.2)}))`;break
          case "osc":case "stripes":count(0,2);body=`vec3(.5+.5*sin(6.283185*(p.x*${arg(0,8)}+time*${arg(1,name==="osc"?0.2:0)})))`;break
          case "circle":count(0,1);body=`vec3(1.-smoothstep(${arg(0,.3)}-.004,${arg(0,.3)},length(p)))`;break
          case "gradient":count(0);body="vec3(fract(p.x+.5))";break
          default:throw Error(`알 수 없는 소스: ${name}`)
        }
      }else if(["distort","modulate","blend","multiply","add","difference"].includes(name)){
        count(1,["distort","modulate","blend"].includes(name)?2:1)
        const other=reference(args[0])
        inputs.push(other)
        const b=`n${other}(p)`
        if(name==="blend")body=`mix(${sample()},${b},${arg(1,.5)})`
        else if(name==="multiply")body=`${sample()}*${b}`
        else if(name==="add")body=`${sample()}+${b}`
        else if(name==="difference")body=`abs(${sample()}-${b})`
        else body=sample(`p+(${b}.rg-.5)*${arg(1,.2)}`)
      }else if(name==="out"){
        count(0)
        if(statement.name)throw Error("out은 변수에 할당할 수 없습니다.")
        body=sample()
      }else if(name==="invert"){count(0);body=`1.-${sample()}`}
      else if(name==="palette"){
        count(1)
        if(!Object.hasOwn(palettes,args[0]))throw Error("팔레트: mint, dusk, ice")
        const [a,b,c]=palettes[args[0]]
        body=`tint(${sample()}.r,vec3(${a}),vec3(${b}),vec3(${c}))`
      }else{
        count(name==="translate"?2:1)
        const a=arg(0)
        switch(name){
          case "rotate":body=sample(`rotate2(p,${a})`);break
          case "scale":case "zoom":body=sample(`p/max(.001,${a})`);break
          case "translate":body=sample(`p-vec2(${a},${arg(1)})`);break
          case "repeat":body=sample(`fract(p*${a}+.5)-.5`);break
          case "kaleid":body=sample(`fold(p,${a})`);break
          case "threshold":body=`step(vec3(${a}),${sample()})`;break
          case "pixelate":body=sample(`floor(p*max(1.,${a}))/max(1.,${a})`);break
          default:throw Error(`알 수 없는 효과: ${name}`)
        }
      }
      current=emit(name,inputs,body)
      if(name==="out")output=current
    }
    if(statement.name){
      if(statement.name==="previous"||refs.has(statement.name))throw Error(`이미 정의한 이름: ${statement.name}`)
      refs.set(statement.name,current)
    }else if(output===undefined)throw Error("연결 끝에 | out을 붙여 주세요.")
  }
  if(output===undefined)throw Error("출력 노드 | out이 필요합니다.")
  const glsl=header+`vec3 tint(float v,vec3 a,vec3 b,vec3 c){
  return mix(mix(a,b,smoothstep(0.,.6,v)),c,smoothstep(.55,1.,v));
}
`+functions.join("\n")+`
void main(){color=vec4(n${output}(gl_FragCoord.xy/512.-.5),1.);}`
  return {ast,graph,glsl,feedback:refs.has("previous")}
}
