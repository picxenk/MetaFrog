import {match,map,many,or} from "../../src/index.js"

// Flat terms, Horn clauses and depth-first search.
export function run(source){
  const name=/[a-z]\w*/
  const term=/[a-zA-Z]\w*/
  const list=p=>map([p,many([",",p])],([head,rest])=>[head,...rest.map(x=>x[1])])
  const goal=map([name,"(",list(term),")"],([pred,,args])=>({pred,args}))
  const clause=or(
    map([goal,":-",list(goal),"."],([head,,body])=>({head,body})),
    map([goal,"."],([head])=>({head,body:[]}))
  )
  const tokens=source.match(/:-|\?-|\w+|\S/g)??[]
  const parsed=match([many(clause),"?-",list(goal),"."],tokens)
  if(!parsed.ok)throw Error(`토큰 ${parsed.at+1}: 사실과 규칙 뒤에 ?- 질문. 을 적어 주세요.`)
  const [rules,,query]=parsed.value
  const variable=x=>/^[A-Z]/.test(x)
  const vars=[...new Set(query.flatMap(g=>g.args).filter(variable))]
  const lookup=(env,x)=>{while(env.has(x))x=env.get(x);return x}
  const answers=[]
  let id=0
  function solve(goals,env){
    if(++id>5000)throw Error("탐색 한도 초과")
    if(!goals.length){
      answers.push(vars.map(x=>`${x} = ${lookup(env,x)}`).join(", ")||"true")
      return
    }
    const [first,...rest]=goals
    const suffix=`#${id}`
    const rename=x=>variable(x)?x+suffix:x
    for(const {head,body} of rules){
      if(head.pred!==first.pred||head.args.length!==first.args.length)continue
      const next=new Map(env)
      const ok=head.args.every((arg,i)=>{
        const a=lookup(next,rename(arg)), b=lookup(next,first.args[i])
        if(a===b)return true
        if(variable(a))next.set(a,b)
        else if(variable(b))next.set(b,a)
        else return false
        return true
      })
      if(ok)solve([...body.map(g=>({...g,args:g.args.map(rename)})),...rest],next)
    }
  }
  solve(query,new Map())
  return {text:answers.join(" ;\n")||"false"}
}
