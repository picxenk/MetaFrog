// 객체와 캡처
// 객체 패턴은 지정한 속성만 검사합니다. map에 전달한 콜백의 두 번째 인자에서 capture로 저장한 값을 참조할 수 있습니다.
// 실습: 패턴에 level: 4를 추가한 뒤 매칭 결과를 비교해 보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

function main() {
  const user = map(
    { name: capture("who") },
    (_, c) => "안녕, " + c.who
  )
  return match(user, {
    name: "여우", level: 3
  })
}

const result = main()
console.dir(result, {depth:null})
