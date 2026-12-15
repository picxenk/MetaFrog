// 거북이 실행기
// 실행기는 명령에 따라 forward 또는 right를 호출하고, repeat의 body를 재귀적으로 실행합니다. 거북이의 초기 방향은 화면 위쪽입니다.
// 실습: 반복 횟수를 3으로, 회전 각도를 120으로 바꿔 정삼각형을 만들어 보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

import { draw } from "../../logo.js"
const commands = []
const forward = n => commands.push(["move", n])
const right = n => commands.push(["turn", n])

const source = new URLSearchParams(location.search).get("source") ?? "REPEAT 4 [FD 100 RT 90]"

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
  const parsed = match(program, tokens)
  if (!parsed.ok) return parsed

  function execute(nodes) {
    for (const node of nodes) {
      if (node.op === "move") forward(node.n)
      if (node.op === "turn") right(node.n)
      if (node.op === "repeat") {
        for (let i = 0; i < node.n; i++)
          execute(node.body)
      }
    }
  }
  execute(parsed.value)
  return parsed
}

const result = main()
console.dir(result, {depth:null})

if (result.ok) draw(document.querySelector("canvas"), commands)

document.querySelector("pre").textContent = JSON.stringify(result,null,2)
