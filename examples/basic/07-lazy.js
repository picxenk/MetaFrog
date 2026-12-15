// 재귀 패턴
// lazy는 규칙을 처음 사용할 때 참조를 해석합니다. 이 예제에서는 여는 괄호를 읽은 뒤 같은 규칙을 재귀적으로 적용합니다.
// 실습: 닫는 괄호 하나를 지우고 오류 위치를 확인해 보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

function main() {
  const expr = lazy(() => or(
    "x",
    ["(", expr, ")"]
  ))

  return match(expr, "((x))")
}

const result = main()
console.dir(result, {depth:null})
