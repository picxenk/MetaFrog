// 데이터 스택
// 배열의 마지막 요소가 스택의 최상단에 해당합니다. pop은 이 값을 꺼내고, 스택이 비어 있으면 오류를 발생시킵니다.
// 실습: 입력의 숫자 순서를 바꿔 top을 예측해 보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

const source = process.argv[2] ?? "10 20 30"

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
  for(const w of words) s.push(w)
  const top=pop()
  return {ok:true,value:{top,rest:s}}
}

const result = main()
console.dir(result, {depth:null})
