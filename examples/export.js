import { mkdirSync, writeFileSync } from "node:fs"
import { basics } from "../basics.js"
import { projects } from "../logo.js"
import { forth } from "../forth.js"

const courses = [
  ["basic", basics, "match sequence choice map capture not lazy simplify"],
  ["logo", projects, "tokens forward turn repeat turtle flower"],
  ["forth", forth, "tokens stack arithmetic shuffle dictionary definitions pixel gradient patterns animation"]
]
const api = 'import { match, map, many, capture, or, not, lazy } from "../../src/index.js"'
const turtle = `import { draw } from "../../logo.js"
const commands = []
const forward = n => commands.push(["move", n])
const right = n => commands.push(["turn", n])`
const shader = `function render(pixel, animated = false) {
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
}`
let readme = `# 매뉴얼 예제

프로젝트 루트에서 \`npm start\` 후 http://127.0.0.1:8080/examples/ 에서 그래픽 예제의 HTML을 연다.
콘솔 예제는 \`node examples/basic/01-match.js\`처럼 실행한다.
LOGO와 Forth는 파일명 뒤에 따옴표로 묶은 프로그램을 전달하거나, 그래픽 페이지 주소에 \`?source=X\`처럼 입력을 지정할 수 있다.
각 파일은 앞 단계 없이 실행된다. 매뉴얼 변경 후 \`node examples/export.js\`를 실행하면 생성 파일을 덮어쓴다.
`
for (const [folder, lessons, names] of courses) {
  const dir = new URL(`./${folder}/`, import.meta.url)
  mkdirSync(dir, {recursive:true})
  readme += `\n## ${folder}\n\n`
  lessons.forEach(([title,,intro,code,task,input,base], i) => {
    const name = `${String(i+1).padStart(2,"0")}-${names.split(" ")[i]}`
    const logo = folder==="logo" && i>=4
    const pixels = folder==="forth" && i>=7
    const graphic = logo || pixels
    const source = graphic ? 'new URLSearchParams(location.search).get("source")' : 'process.argv[2]'
    const content = [
      `// ${title}\n// ${intro}\n// 실습: ${task}`, api,
      logo && turtle, pixels && shader,
      input != null && `const source = ${source} ?? ${JSON.stringify(input)}`,
      `function main() {\n${[base,code].filter(Boolean).join("\n\n").split("\n").map(line=>line?"  "+line:"").join("\n")}\n}`,
      `const result = main()\nconsole.dir(result, {depth:null})`,
      logo && `if (result.ok) draw(document.querySelector("canvas"), commands)`,
      graphic && `document.querySelector("pre").textContent = JSON.stringify(result,null,2)`
    ].filter(Boolean).join("\n\n")
    writeFileSync(new URL(`${name}.js`,dir),content+"\n")
    readme += `- [${title}](${folder}/${name}.js)${graphic?` · [화면](${folder}/${name}.html)`:""}\n`
    if(graphic) writeFileSync(new URL(`${name}.html`,dir),`<!doctype html>
<html lang="ko"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>body{max-width:640px;margin:2em auto;background:#f5fcf6;color:#193e30;font:16px system-ui}canvas{width:100%;background:white;image-rendering:pixelated}input{width:75%;padding:8px}form{margin-bottom:16px}pre{overflow:auto}</style>
<h1>${title}</h1>
<form><input name="source" aria-label="프로그램"><button>실행</button></form>
<canvas width="${logo?640:256}" height="${logo?560:256}"></canvas><pre></pre>
<script>
document.querySelector("input").value=new URLSearchParams(location.search).get("source") ?? ${JSON.stringify(input)}
window.onerror=message=>document.querySelector("pre").textContent=message
</script>
<script type="module" src="./${name}.js"></script></html>
`)
  })
}
writeFileSync(new URL("README.md",import.meta.url),readme)
