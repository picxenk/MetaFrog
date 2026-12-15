// 회전과 순서
// RT는 시계 방향으로 회전하는 명령입니다. or로 전진과 회전을 선택하고 many로 명령 목록을 만듭니다.
// 실습: RT 90을 RIGHT 120으로 바꾸고 두 번째 명령의 n을 확인하세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

const source = process.argv[2] ?? "FD 100 RT 90 FD 60"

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
  const program = many(or(fd, rt))
  return match(program, tokens)
}

const result = main()
console.dir(result, {depth:null})
