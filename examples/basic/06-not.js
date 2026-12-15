// 부정 검사
// not은 안쪽 패턴이 실패할 때만 성공합니다. 검사 전후의 입력 위치는 같습니다.
// 실습: 입력을 "adminfox"로 바꾸고 왜 실패하는지 살펴보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

function main() {
  const word = map(
    [not("admin"), /[a-z]+/],
    ([, name]) => name
  )
  return match(word, "fox")
}

const result = main()
console.dir(result, {depth:null})
