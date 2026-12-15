// 좌표와 밝기
// X와 Y는 0~255 범위의 좌표를 스택에 넣습니다. 매번 스택을 비우고 최종 숫자의 하위 8비트를 밝기로 사용합니다.
// 실습: X Y - 로 바꾸고 음수가 어떤 밝기가 되는지 확인하세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

const source = process.argv[2] ?? "X Y +"

function main() {
  const tokens = source.trim().toUpperCase()
    .split(/\s+/).filter(Boolean)
  const atom = or(map(/-?\d+/, Number), /\S+/)
  const words = match(many(atom), tokens).value
  const s = []
  function pop() {
    if (!s.length) throw Error("스택 부족")
    return s.pop()
  }
  const ops = {
    "+": (a,b) => a+b,
    "-": (a,b) => a-b,
    "*": (a,b) => a*b
  }
  const moves = {
    DUP() { const a=pop(); s.push(a,a) },
    DROP() { pop() },
    SWAP() {
      const b=pop(), a=pop()
      s.push(b,a)
    }
  }
  function step(w) {
    if (typeof w === "number") s.push(w)
    else if (Object.hasOwn(moves,w)) moves[w]()
    else if (Object.hasOwn(ops,w)) {
      const b=pop()
      s.push(ops[w](pop(),b))
    } else throw Error("모르는 Word: "+w)
  }
  const dict = new Map()
  const program = []
  for (let i=0; i<words.length; i++) {
    if (words[i] !== ":") {
      program.push(words[i]); continue
    }
    const name = words[++i]
    const end = words.indexOf(";", i+1)
    if (typeof name !== "string" || end<0)
      throw Error(": 이름 본문 ; 형식 필요")
    dict.set(name, words.slice(i+1,end))
    i=end
  }
  function execute(list, log, depth=0) {
    if(depth>32) throw Error("호출 깊이 초과")
    for(const w of list) {
      if(dict.has(w)) execute(dict.get(w),log,depth+1)
      else step(w)
      if(log) log.push([w,...s])
    }
  }

  function pixel(x,y,t,log) {
    s.length=0
    moves.X=()=>s.push(x)
    moves.Y=()=>s.push(y)
    moves.T=()=>s.push(t)
    execute(program,log)
    if(s.length!==1 || !Number.isFinite(s[0]))
      throw Error("스택에 유한한 숫자가 하나만 남아야 합니다.")
    return pop() & 255
  }
  const log=[]
  const light=pixel(120,160,0,log)
  return {ok:true,value:{light,log}}
}

const result = main()
console.dir(result, {depth:null})
