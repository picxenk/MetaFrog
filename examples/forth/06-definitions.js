// 사용자 정의
// 이 구현에서는 : 이름 본문 ; 형식으로 정의한 Word를 먼저 사전에 등록합니다. execute는 등록된 이름을 만나면 본문을 재귀적으로 실행합니다.
// 실습: 두 번째 정의 : CUBE DUP SQUARE * ; 를 추가하고 3 CUBE를 실행하세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

const source = process.argv[2] ?? ": SQUARE DUP * ; 7 SQUARE"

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
  execute(program)
  return {ok:true,value:s}
}

const result = main()
console.dir(result, {depth:null})
