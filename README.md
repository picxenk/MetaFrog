# MetaFrog

MetaFrog는 JavaScript의 문자열, 정규식, 배열, 객체를 패턴으로 사용해 입력을 분석하고 변환하는 경량 라이브러리입니다. 한국어·영어로 제공되는 웹 매뉴얼에서 LOGO, Forth, Prolog, Picotalk, L-system, Flow의 구현을 직접 실행해 볼 수 있습니다.

## 사용 예시

외부 패키지나 빌드 과정 없이 [src/index.js](./src/index.js)를 ES 모듈로 가져와 사용합니다.

```js
import { match, map } from "./src/index.js"

const forward = map(["FD ", /\d+/], ([, n]) => ({ move: Number(n) }))

match(forward, "FD 30") // { ok: true, value: { move: 30 } }
```

## 매뉴얼 실행

Node.js 22 이상, npm, Python 3이 설치된 환경에서 프로젝트 루트의 다음 명령을 실행합니다.

```sh
npm test   # 코어 테스트
npm start  # 매뉴얼 서버 시작
```

브라우저에서 [한국어](http://127.0.0.1:8080/?lang=ko) 또는 [English](http://127.0.0.1:8080/?lang=en)를 선택하세요. Flow의 실시간 렌더링에는 WebGL 2가 필요합니다.

## 문서

[설계 명세](./PROJECT.md) · [독립 실행 예제](./examples/README.md) · [관련 연구](./RELATED-WORK.md) · [개발 기록](./PROMPTS_LOG.md)
