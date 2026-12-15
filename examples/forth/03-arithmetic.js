// 후위 계산
// 3 4 + 는 스택에 3과 4를 넣은 뒤 두 값을 더합니다. 뺄셈에서는 먼저 꺼낸 값이 오른쪽 피연산자가 됩니다.
// 실습: 10 3 - 2 * 와 10 3 2 * - 의 차이를 확인하세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

const source = process.argv[2] ?? "10 3 - 2 *"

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
  for (const w of words) {
    if(typeof w==="number") s.push(w)
    else {
      const b=pop()
      s.push(ops[w](pop(),b))
    }
  }
  return {ok:true,value:s}
}

const result = main()
console.dir(result, {depth:null})
