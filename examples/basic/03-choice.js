// 선택과 반복
// or는 처음 성공한 패턴을 선택합니다. many는 더 읽을 수 없을 때까지 0번 이상 반복합니다.
// 실습: or에 "fox"를 추가하고 입력을 "foxdog"로 바꿔 보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

function main() {
  const pet = or("cat", "dog")
  const pattern = many(pet)

  return match(pattern, "catdogcat")
}

const result = main()
console.dir(result, {depth:null})
