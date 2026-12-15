const parse=`const tokens = source.trim().toUpperCase()
  .split(/\\s+/).filter(Boolean)
const atom = or(map(/-?\\d+/, Number), /\\S+/)
const words = match(many(atom), tokens).value`
const stack=`const s = []
function pop() {
  if (!s.length) throw Error("스택 부족")
  return s.pop()
}`
const math=`const ops = {
  "+": (a,b) => a+b,
  "-": (a,b) => a-b,
  "*": (a,b) => a*b
}`
const shuffle=`const moves = {
  DUP() { const a=pop(); s.push(a,a) },
  DROP() { pop() },
  SWAP() {
    const b=pop(), a=pop()
    s.push(b,a)
  }
}`
const dispatch=`function step(w) {
  if (typeof w === "number") s.push(w)
  else if (Object.hasOwn(moves,w)) moves[w]()
  else if (Object.hasOwn(ops,w)) {
    const b=pop()
    s.push(ops[w](pop(),b))
  } else throw Error("모르는 Word: "+w)
}`
const trace=`const trace = []
for (const w of words) {
  step(w)
  trace.push([w, ...s])
}
return {ok:true, value:trace}`
const define=`const dict = new Map()
const program = []
for (let i=0; i<words.length; i++) {
  if (words[i] !== ":") {
    program.push(words[i]); continue
  }
  const name = words[++i]
  const end = words.indexOf(";", i+1)
  if (typeof name !== "string" || end<0)
    throw Error(": 이름 본문 ; 형식 필요")
  dict.set(name, words.slice(i+1,end))
  i=end
}`
const vm=`function execute(list, log, depth=0) {
  if(depth>32) throw Error("호출 깊이 초과")
  for(const w of list) {
    if(dict.has(w)) execute(dict.get(w),log,depth+1)
    else step(w)
    if(log) log.push([w,...s])
  }
}`
const core=[parse,stack,math,shuffle,dispatch].join("\n")
const engine=[core,define,vm].join("\n")
const pixel=`function pixel(x,y,t,log) {
  s.length=0
  moves.X=()=>s.push(x)
  moves.Y=()=>s.push(y)
  moves.T=()=>s.push(t)
  execute(program,log)
  if(s.length!==1 || !Number.isFinite(s[0]))
    throw Error("스택에 유한한 숫자가 하나만 남아야 합니다.")
  return pop() & 255
}`
const extra=`ops.XOR=(a,b)=>a^b
ops.MOD=(a,b)=>a%b
moves.SQRT=()=>s.push(Math.sqrt(pop()))`
export const forth=[
["숫자와 Word","작은 Forth 문법 설계하기","이 예제의 Forth 문법은 공백으로 구분한 정수와 명령어(Word)로 구성됩니다. 정수 패턴에 일치하지 않는 토큰은 문자열로 유지합니다.",parse+"\nreturn {ok:true, value:words}","-5 dup * 를 입력하고 각 토큰의 타입을 비교하세요.","3 4 +",""],
["데이터 스택","마지막에 넣은 값 꺼내기","배열의 마지막 요소가 스택의 최상단에 해당합니다. pop은 이 값을 꺼내고, 스택이 비어 있으면 오류를 발생시킵니다.",stack+`\nfor(const w of words) s.push(w)
const top=pop()
return {ok:true,value:{top,rest:s}}`,"입력의 숫자 순서를 바꿔 top을 예측해 보세요.","10 20 30",parse],
["후위 계산","연산자를 숫자 뒤에 놓기","3 4 + 는 스택에 3과 4를 넣은 뒤 두 값을 더합니다. 뺄셈에서는 먼저 꺼낸 값이 오른쪽 피연산자가 됩니다.",math+`\nfor (const w of words) {
  if(typeof w==="number") s.push(w)
  else {
    const b=pop()
    s.push(ops[w](pop(),b))
  }
}
return {ok:true,value:s}`,"10 3 - 2 * 와 10 3 2 * - 의 차이를 확인하세요.","10 3 - 2 *",parse+"\n"+stack],
["스택 조작","스택의 기본 연산","DUP은 최상단 값을 복제하고, SWAP은 상단 두 값을 교환하며, DROP은 최상단 값을 제거합니다. 결과의 각 행에는 실행한 Word와 실행 직후의 스택이 표시됩니다.",shuffle+"\n"+dispatch+"\n"+trace,"5 DUP * 를 실행하고 제곱이 만들어지는 과정을 따라가세요.","2 5 SWAP DUP * DROP",[parse,stack,math].join("\n")],
["명령 사전","새 연산 등록하기","두 숫자에 적용할 연산은 ops에, 스택을 직접 조작하는 명령은 moves에 등록합니다. step은 이름을 기준으로 실행할 함수를 찾습니다.",`ops.MAX = (a,b) => Math.max(a,b)
moves.DOUBLE = () => s.push(pop()*2)
`+trace,"MIN을 추가해 3 8 MIN DOUBLE을 계산하세요.","3 8 MAX DOUBLE",core],
["사용자 정의","여러 Word에 이름 붙이기","이 구현에서는 : 이름 본문 ; 형식으로 정의한 Word를 먼저 사전에 등록합니다. execute는 등록된 이름을 만나면 본문을 재귀적으로 실행합니다.",define+"\n"+vm+`\nexecute(program)
return {ok:true,value:s}`,"두 번째 정의 : CUBE DUP SQUARE * ; 를 추가하고 3 CUBE를 실행하세요.",": SQUARE DUP * ; 7 SQUARE",core],
["좌표와 밝기","한 픽셀의 밝기 계산하기","X와 Y는 0~255 범위의 좌표를 스택에 넣습니다. 매번 스택을 비우고 최종 숫자의 하위 8비트를 밝기로 사용합니다.",pixel+`\nconst log=[]
const light=pixel(120,160,0,log)
return {ok:true,value:{light,log}}`,"X Y - 로 바꾸고 음수가 어떤 밝기가 되는지 확인하세요.","X Y +",engine],
["픽셀 셰이더","모든 좌표에서 프로그램 실행하기","render는 256×256 화면의 각 픽셀에서 pixel을 호출합니다. 밝기 0은 검은색, 255는 흰색입니다. 화면을 클릭하면 해당 좌표의 스택 변화를 확인할 수 있습니다.",pixel+"\nreturn render(pixel)","X, Y, X Y + 를 차례로 입력해 방향을 비교하세요.","X",engine],
["절차적 무늬","수식으로 무늬 만들기","XOR는 두 비트가 다를 때 1을 반환하고, MOD는 나눗셈의 나머지를 구합니다. SQRT로 중심까지의 거리를 계산할 수도 있습니다.",extra+"\nreturn render(pixel)"," : S DUP * ; X 128 - S Y 128 - S + SQRT 32 MOD 8 * 를 실행해 동심원을 그리세요.","X Y XOR",engine+"\n"+pixel],
["시간과 움직임","시간을 입력으로 추가하기","두 번째 인자가 true이면 프레임마다 T가 증가합니다. 좌표에 시간을 더해 밝기의 경계를 이동시켜 보세요.",extra+"\nreturn render(pixel, true)","T 뒤에 3 * 를 넣어 속도를 바꿔 보세요. 일시정지한 뒤 픽셀을 클릭해 값을 확인하세요.",": S DUP * ; X 128 - S Y 128 - S + SQRT T + 32 MOD 8 *",engine+"\n"+pixel]
]
