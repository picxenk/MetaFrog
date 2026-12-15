// 반복문
// REPEAT의 대괄호 안에도 동일한 program 규칙을 적용합니다. lazy로 참조를 미루고, 반복할 명령 목록을 body에 저장합니다.
// 실습: REPEAT 2 [REPEAT 3 [FD 50 RT 120] RT 30]을 입력하고 body 안쪽을 살펴보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

const source = process.argv[2] ?? "REPEAT 4 [FD 100 RT 90]"

function main() {
  const tokens = source.toUpperCase()
    .match(/\[|\]|[^\s[\]]+/g) ?? []
  const num = map(/\d+/, Number)
  const fd = map(
    [or("FD", "FORWARD"), num],
    ([, n]) => ({ op: "move", n })
  )
  const rt = map(
    [or("RT", "RIGHT"), num],
    ([, n]) => ({ op: "turn", n })
  )

  const repeat = map(
    ["REPEAT", num, "[",
      lazy(() => program), "]"],
    ([, n, , body]) =>
      ({ op: "repeat", n, body })
  )
  const program = many(or(fd, rt, repeat))
  return match(program, tokens)
}

const result = main()
console.dir(result, {depth:null})
