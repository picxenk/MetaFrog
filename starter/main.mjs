import { parse } from "./language.mjs"
import { createEngine } from "./engine.mjs"

const engine = createEngine(document.querySelector("canvas"))
const input = document.querySelector("#source")
const output = document.querySelector("#result")

function execute(node) {
  if (node.op === "color") engine.color(node.r, node.g, node.b)
}

function run() {
  const result = parse(input.value)
  output.textContent = JSON.stringify(result.ok ? result.value : result, null, 2)
  if (result.ok) execute(result.value)
}

document.querySelector("#run").onclick = run
run()
