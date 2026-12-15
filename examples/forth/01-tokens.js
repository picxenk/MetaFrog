// 숫자와 Word
// 이 예제의 Forth 문법은 공백으로 구분한 정수와 명령어(Word)로 구성됩니다. 정수 패턴에 일치하지 않는 토큰은 문자열로 유지합니다.
// 실습: -5 dup * 를 입력하고 각 토큰의 타입을 비교하세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

const source = process.argv[2] ?? "3 4 +"

function main() {
  const tokens = source.trim().toUpperCase()
    .split(/\s+/).filter(Boolean)
  const atom = or(map(/-?\d+/, Number), /\S+/)
  const words = match(many(atom), tokens).value
  return {ok:true, value:words}
}

const result = main()
console.dir(result, {depth:null})
