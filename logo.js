const tokens=`const tokens = source.toUpperCase()
  .match(/\\[|\\]|[^\\s[\\]]+/g) ?? []`
const fd=`const num = map(/\\d+/, Number)
const fd = map(
  [or("FD", "FORWARD"), num],
  ([, n]) => ({ op: "move", n })
)`
const turn=`const rt = map(
  [or("RT", "RIGHT"), num],
  ([, n]) => ({ op: "turn", n })
)`
const repeat=`const repeat = map(
  ["REPEAT", num, "[",
    lazy(() => program), "]"],
  ([, n, , body]) =>
    ({ op: "repeat", n, body })
)
const program = many(or(fd, rt, repeat))`
const parse=`const parsed = match(program, tokens)
if (!parsed.ok) return parsed`
const execute=`function execute(nodes) {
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
return parsed`
const common=[tokens,fd,turn].join("\n")
const square="REPEAT 4 [FD 100 RT 90]"
export const projects=[
  ["토큰 나누기","LOGO 코드를 단어로 나누기","LOGO 프로그램을 분석하는 첫 단계는 토큰화입니다. 아래 JavaScript 코드는 입력을 대문자로 변환한 뒤 단어와 대괄호를 각각의 토큰으로 분리합니다.",tokens+`\nreturn match(many(capture("token")), tokens)`,"공백을 지워 [fd 30]처럼 붙여도 괄호가 따로 나오는지 확인해 보세요.","repeat 2 [ fd 30 rt 90 ]",""],
  ["전진 명령","FD를 명령 객체로 바꾸기","앞 단계의 토큰화 코드는 공통 코드에서 확인할 수 있습니다. 이번에는 이동 거리를 숫자로 변환하고 FD와 함께 하나의 명령 객체로 구성합니다.",fd+`\nreturn match(fd, tokens)`,'or에 "GO"를 추가하고 LOGO 입력을 GO 80으로 바꿔 보세요.',"FD 100",tokens],
  ["회전과 순서","여러 명령을 순서대로 읽기","RT는 시계 방향으로 회전하는 명령입니다. or로 전진과 회전을 선택하고 many로 명령 목록을 만듭니다.",turn+`\nconst program = many(or(fd, rt))\nreturn match(program, tokens)`,"RT 90을 RIGHT 120으로 바꾸고 두 번째 명령의 n을 확인하세요.","FD 100 RT 90 FD 60",tokens+"\n"+fd],
  ["반복문","REPEAT 안에 명령 담기","REPEAT의 대괄호 안에도 동일한 program 규칙을 적용합니다. lazy로 참조를 미루고, 반복할 명령 목록을 body에 저장합니다.",repeat+`\nreturn match(program, tokens)`,"REPEAT 2 [REPEAT 3 [FD 50 RT 120] RT 30]을 입력하고 body 안쪽을 살펴보세요.",square,common],
  ["거북이 실행기","명령 트리로 사각형 그리기","실행기는 명령에 따라 forward 또는 right를 호출하고, repeat의 body를 재귀적으로 실행합니다. 거북이의 초기 방향은 화면 위쪽입니다.",execute,"반복 횟수를 3으로, 회전 각도를 120으로 바꿔 정삼각형을 만들어 보세요.",square,[common,repeat,parse].join("\n")],
  ["중첩 반복","중첩 반복으로 꽃 그리기","파서와 실행기를 연결해 중첩 반복문을 처리합니다. 안쪽 반복문은 사각형을 그리고 바깥쪽 반복문은 다음 사각형을 그릴 방향을 바꿉니다.",parse+"\n"+execute,"바깥 반복을 12회, 회전을 30도로 바꿔 보세요. AST 보기로 그림과 명령 트리를 비교해 보세요.",`REPEAT 36 [ ${square} RT 10 ]`,common+"\n"+repeat]
]

export function draw(canvas,commands){
  const ctx=canvas.getContext("2d")
  let x=0,y=0,a=0
  const points=[[x,y]]
  for(const [op,n] of commands){
    if(op==="turn")a+=n*Math.PI/180
    else points.push([x+=Math.sin(a)*n,y-=Math.cos(a)*n])
  }
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const left=Math.min(...xs),top=Math.min(...ys)
  const w=Math.max(...xs)-left,h=Math.max(...ys)-top
  const scale=Math.min(540/(w||1),460/(h||1))
  ctx.clearRect(0,0,640,560)
  ctx.save()
  ctx.translate(320-(left+w/2)*scale,280-(top+h/2)*scale)
  ctx.beginPath()
  for(const [px,py] of points)ctx.lineTo(px*scale,py*scale)
  ctx.strokeStyle="#187466";ctx.lineWidth=3;ctx.stroke()
  ctx.translate(x*scale,y*scale);ctx.rotate(a)
  ctx.fillStyle="#65c236";ctx.fill(new Path2D("M0 -21L16 17L0 10L-16 17Z"))
  ctx.restore()
}
