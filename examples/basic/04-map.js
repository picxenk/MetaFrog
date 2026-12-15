// 결과 변환
// map은 매칭에 성공하면 지정한 함수의 반환값을 결과로 사용합니다. 여기서는 두 문자열을 숫자로 변환한 뒤 더합니다.
// 실습: 입력과 패턴의 +를 *로 바꾸고 계산 함수도 곱셈으로 바꿔 보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

function main() {
  const num = map(/[0-9]+/, Number)
  const sum = map(
    [num, "+", num],
    ([a, , b]) => a + b
  )
  return match(sum, "12+3")
}

const result = main()
console.dir(result, {depth:null})
