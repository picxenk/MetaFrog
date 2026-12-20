export function createEngine(canvas) {
  const ctx = canvas.getContext("2d")

  function color(r, g, b) {
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  return { color }
}
