// 종합 실습
// 토큰 배열로 덧셈 트리를 만들고 객체 패턴으로 다시 읽습니다. 오른쪽 값이 0이면 왼쪽 값만 남깁니다.
// 실습: 마지막 줄을 return tree로 바꿔 변환 전의 구조를 확인해 보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

function main() {
  const n = map(/\d+/, Number)
  const add = map([n, "+", n],
    ([left, , right]) => ({left, right}))
  const tree = match(add, ["7", "+", "0"])
  const rule = map(
    {left: capture("x"), right: 0},
    (_, c) => c.x)
  return match(rule, tree.value)
}

const result = main()
console.dir(result, {depth:null})
