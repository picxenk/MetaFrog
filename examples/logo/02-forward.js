// 전진 명령
// 앞 단계의 토큰화 코드는 공통 코드에서 확인할 수 있습니다. 이번에는 이동 거리를 숫자로 변환하고 FD와 함께 하나의 명령 객체로 구성합니다.
// 실습: or에 "GO"를 추가하고 LOGO 입력을 GO 80으로 바꿔 보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

const source = process.argv[2] ?? "FD 100"

function main() {
  const tokens = source.toUpperCase()
    .match(/\[|\]|[^\s[\]]+/g) ?? []

  const num = map(/\d+/, Number)
  const fd = map(
    [or("FD", "FORWARD"), num],
    ([, n]) => ({ op: "move", n })
  )
  return match(fd, tokens)
}

const result = main()
console.dir(result, {depth:null})
