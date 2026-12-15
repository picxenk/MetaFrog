// 토큰 나누기
// LOGO 프로그램을 분석하는 첫 단계는 토큰화입니다. 아래 JavaScript 코드는 입력을 대문자로 변환한 뒤 단어와 대괄호를 각각의 토큰으로 분리합니다.
// 실습: 공백을 지워 [fd 30]처럼 붙여도 괄호가 따로 나오는지 확인해 보세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

const source = process.argv[2] ?? "repeat 2 [ fd 30 rt 90 ]"

function main() {
  const tokens = source.toUpperCase()
    .match(/\[|\]|[^\s[\]]+/g) ?? []
  return match(many(capture("token")), tokens)
}

const result = main()
console.dir(result, {depth:null})
