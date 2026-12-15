// 시퀀스와 정규식
// 배열 패턴은 각 요소를 왼쪽부터 순서대로 검사합니다. 정규식은 현재 위치에서 시작하며, 각 요소의 매칭 결과는 배열로 반환됩니다.
// 실습: 숫자도 허용하도록 [a-z]를 [a-z0-9]로 바꾸고 @fox7을 입력해 보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

function main() {
  const name = /[a-z]+/
  const pattern = ["@", name]

  return match(pattern, "@fox")
}

const result = main()
console.dir(result, {depth:null})
