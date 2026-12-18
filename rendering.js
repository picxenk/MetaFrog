export function renderingLessons(en){
  const pixel=`function pixel(x,y,t) {
  return (x+y) & 255
}`
  return [
    [en?"Brightness":"밝기와 색상",en?"Turn a number into a color":"숫자 하나로 색 만들기",
    en?"For now, use JavaScript alone. A pixel stores red, green, blue and opacity. Equal RGB values make gray. Alpha 255 makes it opaque.":"잠시 Forth를 내려놓고 JavaScript로 화면을 만듭니다. 픽셀 하나는 빨강, 초록, 파랑, 불투명도 순으로 네 값을 저장합니다. 세 색의 값이 같으면 회색이고, 마지막 값 255는 완전 불투명입니다.",
    `const light = 128
const rgba = [light, light, light, 255]
return display(1, new Uint8ClampedArray(rgba))`,
    en?"Try 0 and 255. Then display [255, 0, 0, 255]. The preview enlarges a single pixel.":"한 픽셀을 확대해 보여줍니다. light를 0과 255로 바꾼 뒤 [255, 0, 0, 255]도 표시해 보세요."],
    [en?"Pixel buffer":"픽셀 버퍼",en?"Fill an 8 × 8 grid":"8 × 8 화면 채우기",
    en?"Start at the top left. Each row has 8 pixels, each pixel takes 4 bytes. At (2, 1), red starts at byte (1 × 8 + 2) × 4 = 40. display sends the buffer to Canvas as ImageData.":"왼쪽 위부터 오른쪽으로 한 줄씩 채웁니다. 한 줄은 8픽셀, 한 픽셀은 4바이트이므로 (2, 1)의 빨강은 (1 × 8 + 2) × 4 = 40번 바이트에 들어갑니다. display는 이 배열을 Canvas에 ImageData로 표시합니다.",
    `const size = 8
const pixels = new Uint8ClampedArray(size*size*4)
for(let y=0; y<size; y++) {
  for(let x=0; x<size; x++) {
    const i = (y*size+x)*4
    const light = x*32
    pixels.set([light,light,light,255], i)
  }
}
return display(size,pixels)`,
    en?"Change x*32 to y*32. Then try (x+y)%2*255 for a checkerboard.":"x*32를 y*32로 바꿔 밝아지는 방향을 확인하세요. (x+y)%2*255로 바꾸면 왜 바둑판이 될까요?"],
    [en?"Pixel function":"픽셀 함수",en?"Let the renderer call your function":"렌더러에 밝기 계산 맡기기",
    en?"render runs the same loop on the CPU for 256 × 256 pixels. It calls pixel(x,y,t) 65,536 times per frame and writes each result to RGB. Keeping the low 8 bits wraps 256 to 0.":"render는 앞의 반복문을 CPU에서 256 × 256 크기로 실행합니다. 한 프레임에 pixel(x,y,t)를 65,536번 호출해 반환값을 RGB에 기록합니다. x+y가 같은 대각선은 밝기도 같고, 하위 8비트만 남기므로 256에서 다시 검게 시작합니다.",
    pixel+"\nreturn render(pixel)",
    en?"Click a pixel. Compare return x and return y, then restore the sum for the Forth version.":"픽셀을 클릭해 좌표와 색을 확인하세요. return x와 return y를 비교한 뒤 다음 장의 Forth 버전과 비교할 수 있게 합으로 되돌리세요."]
  ]
}
