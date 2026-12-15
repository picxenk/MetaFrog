// 첫 번째 매칭
// match(패턴, 입력)은 입력 전체가 패턴과 일치하는지 검사합니다. 문자열 패턴에서는 공백과 구두점도 구분합니다.
// 실습: input을 "hello!"로 바꾼 뒤 결과의 at 값이 가리키는 위치를 확인해 보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

function main() {
  const pattern = "hello"
  const input = "hello"

  // 패턴과 입력 비교하기
  return match(pattern, input)
}

const result = main()
console.dir(result, {depth:null})
