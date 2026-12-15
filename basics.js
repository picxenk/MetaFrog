export const basics=[
["첫 번째 매칭","첫 번째 패턴 만들기","match(패턴, 입력)은 입력 전체가 패턴과 일치하는지 검사합니다. 문자열 패턴에서는 공백과 구두점도 구분합니다.",`const pattern = "hello"
const input = "hello"

// 패턴과 입력 비교하기
return match(pattern, input)`,'input을 "hello!"로 바꾼 뒤 결과의 at 값이 가리키는 위치를 확인해 보세요.'],
["시퀀스와 정규식","패턴을 순서대로 연결하기","배열 패턴은 각 요소를 왼쪽부터 순서대로 검사합니다. 정규식은 현재 위치에서 시작하며, 각 요소의 매칭 결과는 배열로 반환됩니다.",`const name = /[a-z]+/
const pattern = ["@", name]

return match(pattern, "@fox")`,"숫자도 허용하도록 [a-z]를 [a-z0-9]로 바꾸고 @fox7을 입력해 보세요."],
["선택과 반복","여러 패턴 중 하나 고르기","or는 처음 성공한 패턴을 선택합니다. many는 더 읽을 수 없을 때까지 0번 이상 반복합니다.",`const pet = or("cat", "dog")
const pattern = many(pet)

return match(pattern, "catdogcat")`,'or에 "fox"를 추가하고 입력을 "foxdog"로 바꿔 보세요.'],
["결과 변환","문자열을 숫자로 바꾸기","map은 매칭에 성공하면 지정한 함수의 반환값을 결과로 사용합니다. 여기서는 두 문자열을 숫자로 변환한 뒤 더합니다.",`const num = map(/[0-9]+/, Number)
const sum = map(
  [num, "+", num],
  ([a, , b]) => a + b
)
return match(sum, "12+3")`,"입력과 패턴의 +를 *로 바꾸고 계산 함수도 곱셈으로 바꿔 보세요."],
["객체와 캡처","필요한 값에 이름 붙이기","객체 패턴은 지정한 속성만 검사합니다. map에 전달한 콜백의 두 번째 인자에서 capture로 저장한 값을 참조할 수 있습니다.",`const user = map(
  { name: capture("who") },
  (_, c) => "안녕, " + c.who
)
return match(user, {
  name: "여우", level: 3
})`,"패턴에 level: 4를 추가한 뒤 매칭 결과를 비교해 보세요."],
["부정 검사","읽지 않고 미리 확인하기","not은 안쪽 패턴이 실패할 때만 성공합니다. 검사 전후의 입력 위치는 같습니다.",`const word = map(
  [not("admin"), /[a-z]+/],
  ([, name]) => name
)
return match(word, "fox")`,'입력을 "adminfox"로 바꾸고 왜 실패하는지 살펴보세요.'],
["재귀 패턴","중첩된 괄호 읽기","lazy는 규칙을 처음 사용할 때 참조를 해석합니다. 이 예제에서는 여는 괄호를 읽은 뒤 같은 규칙을 재귀적으로 적용합니다.",`const expr = lazy(() => or(
  "x",
  ["(", expr, ")"]
))

return match(expr, "((x))")`,"닫는 괄호 하나를 지우고 오류 위치를 확인해 보세요."],
["종합 실습","덧셈 트리 단순화하기","토큰 배열로 덧셈 트리를 만들고 객체 패턴으로 다시 읽습니다. 오른쪽 값이 0이면 왼쪽 값만 남깁니다.",`const n = map(/\\d+/, Number)
const add = map([n, "+", n],
  ([left, , right]) => ({left, right}))
const tree = match(add, ["7", "+", "0"])
const rule = map(
  {left: capture("x"), right: 0},
  (_, c) => c.x)
return match(rule, tree.value)`,"마지막 줄을 return tree로 바꿔 변환 전의 구조를 확인해 보세요."]
]
