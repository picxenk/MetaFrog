// 스택 조작
// DUP은 최상단 값을 복제하고, SWAP은 상단 두 값을 교환하며, DROP은 최상단 값을 제거합니다. 결과의 각 행에는 실행한 Word와 실행 직후의 스택이 표시됩니다.
// 실습: 5 DUP * 를 실행하고 제곱이 만들어지는 과정을 따라가세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

const source = process.argv[2] ?? "2 5 SWAP DUP * DROP"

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
  const trace = []
  for (const w of words) {
    step(w)
    trace.push([w, ...s])
  }
  return {ok:true, value:trace}
}

const result = main()
console.dir(result, {depth:null})
