// 시간과 움직임
// 두 번째 인자가 true이면 프레임마다 T가 증가합니다. 좌표에 시간을 더해 밝기의 경계를 이동시켜 보세요.
// 실습: T 뒤에 3 * 를 넣어 속도를 바꿔 보세요. 일시정지한 뒤 픽셀을 클릭해 값을 확인하세요.

import { match, map, many, capture, or, not, lazy } from "../../src/index.js"

function render(pixel, animated = false) {
  const canvas = document.querySelector("canvas")
  const ctx = canvas.getContext("2d")
  const image = ctx.createImageData(256,256)
  let t = 0
  function frame() {
    for (let i=0; i<65536; i++) {
      const v = pixel(i%256, i>>8, t)
      image.data.set([v,v,v,255], i*4)
    }
    ctx.putImageData(image,0,0)
    t++
    if (animated) requestAnimationFrame(frame)
  }
  frame()
  return {ok:true, value:"256 × 256"}
}

const source = new URLSearchParams(location.search).get("source") ?? ": S DUP * ; X 128 - S Y 128 - S + SQRT T + 32 MOD 8 *"

function main() {
  const tokens = source.trim().toUpperCase()
    .split(/\s+/).filter(Boolean)
  const atom = or(map(/-?\d+/, Number), /\S+/)
  const words = match(many(atom), tokens).value
  const s = []
  function pop() {
    if (!s.length) throw Error("스택 부족")
    return s.pop()
  }
  const ops = {
    "+": (a,b) => a+b,
    "-": (a,b) => a-b,
    "*": (a,b) => a*b
  }
  const moves = {
    DUP() { const a=pop(); s.push(a,a) },
    DROP() { pop() },
    SWAP() {
      const b=pop(), a=pop()
      s.push(b,a)
    }
  }
  function step(w) {
    if (typeof w === "number") s.push(w)
    else if (Object.hasOwn(moves,w)) moves[w]()
    else if (Object.hasOwn(ops,w)) {
      const b=pop()
      s.push(ops[w](pop(),b))
    } else throw Error("모르는 Word: "+w)
  }
  const dict = new Map()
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
  }
  function execute(list, log, depth=0) {
    if(depth>32) throw Error("호출 깊이 초과")
    for(const w of list) {
      if(dict.has(w)) execute(dict.get(w),log,depth+1)
      else step(w)
      if(log) log.push([w,...s])
    }
  }
  function pixel(x,y,t,log) {
    s.length=0
    moves.X=()=>s.push(x)
    moves.Y=()=>s.push(y)
    moves.T=()=>s.push(t)
    execute(program,log)
    if(s.length!==1 || !Number.isFinite(s[0]))
      throw Error("스택에 유한한 숫자가 하나만 남아야 합니다.")
    return pop() & 255
  }

  ops.XOR=(a,b)=>a^b
  ops.MOD=(a,b)=>a%b
  moves.SQRT=()=>s.push(Math.sqrt(pop()))
  return render(pixel, true)
}

const result = main()
console.dir(result, {depth:null})

document.querySelector("pre").textContent = JSON.stringify(result,null,2)
