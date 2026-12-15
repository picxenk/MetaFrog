// 명령 사전
// 두 숫자에 적용할 연산은 ops에, 스택을 직접 조작하는 명령은 moves에 등록합니다. step은 이름을 기준으로 실행할 함수를 찾습니다.
// 실습: MIN을 추가해 3 8 MIN DOUBLE을 계산하세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

const source = process.argv[2] ?? "3 8 MAX DOUBLE"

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

  ops.MAX = (a,b) => Math.max(a,b)
  moves.DOUBLE = () => s.push(pop()*2)
  const trace = []
  for (const w of words) {
    step(w)
    trace.push([w, ...s])
  }
  return {ok:true, value:trace}
}

const result = main()
console.dir(result, {depth:null})
