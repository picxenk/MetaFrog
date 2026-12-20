# MetaFrog Starter

이 폴더에서 실행하세요. / Run in this folder (Python 3):

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

http://127.0.0.1:8000/ → `COLOR 255 120 0` → **Run**

주황색으로 바뀝니다. `COLOR 256 0 0`은 오류를 표시하고 이전 색을 유지합니다.
Expect orange. Invalid input shows an error and keeps the previous color.

```text
COLOR 255 120 0                  index.html
  → {op:"color",r:255,g:120,b:0} language.mjs
  → execute(node)                main.mjs
  → color(255,120,0)             engine.mjs
```

AI 에이전트에게 아래 문장을 복사하고 대괄호 안을 바꾸세요.

> AGENTS.md와 API.md를 읽고 [만들고 싶은 언어와 동작]을 구현해 줘.
> 먼저 예제 프로그램과 파싱 결과를 보여 줘.

> Read AGENTS.md and API.md. Build [your language and behavior].
> Start with example programs and their parsed representations.
