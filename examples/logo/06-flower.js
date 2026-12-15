// 중첩 반복
// 파서와 실행기를 연결해 중첩 반복문을 처리합니다. 안쪽 반복문은 사각형을 그리고 바깥쪽 반복문은 다음 사각형을 그릴 방향을 바꿉니다.
// 실습: 바깥 반복을 12회, 회전을 30도로 바꿔 보세요. AST 보기로 그림과 명령 트리를 비교해 보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

import { draw } from "../../logo.js"
const commands = []
const forward = n => commands.push(["move", n])
const right = n => commands.push(["turn", n])

const source = new URLSearchParams(location.search).get("source") ?? "REPEAT 36 [ REPEAT 4 [FD 100 RT 90] RT 10 ]"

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
