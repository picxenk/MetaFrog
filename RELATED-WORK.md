# MetaFrog와 언어 구현 도구의 계보

**하나의 메타언어로 여러 예제 언어를 만드는 시도는 얼마나 흔한가?**

하나의 기반 도구로 여러 언어를 구현하는 방식은 컴파일러 연구와 프로그래밍 언어 교육에서 오래된 전통이다. 다만 도구마다 공유하는 대상이 다르다. OMeta는 패턴 매칭을, Racket은 언어 확장 장치를, Truffle은 실행과 최적화 기반을 제공한다. 교육용 언어 모음은 공통 엔진 없이도 여러 인터프리터를 비교하는 방식으로 같은 질문을 다룬다.

MetaFrog는 기술적으로는 **OMeta의 범용 패턴 매칭**, 교육적으로는 **Beautiful Racket의 언어 제작 과정**과 **Programming Languages Zoo의 비교 방식**에 가깝다. 여기에 브라우저에서 실행 결과를 직접 조작하는 환경을 결합했다. 아래 비교는 대표 사례를 대상으로 한 정성적 분석이다. 이 조합이 얼마나 드문지 수치로 추정하거나 최초의 시도라고 주장할 근거는 없다.

## 1. 비교 기준: 무엇을 공통화하는가

메타언어는 다른 언어의 규칙을 기술하는 언어다. 언어 구현 프레임워크는 그 규칙을 처리하거나 실행하는 기반을 제공한다. 교재와 예제 모음은 여러 구현을 어떤 순서와 관점으로 비교할지 결정한다. 세 역할을 구분해야 MetaFrog의 어느 부분이 어떤 선행 사례와 닮았는지 설명할 수 있다.

| 사례 | 공유하는 핵심 요소 | 여러 언어를 구현하는 목적 |
| --- | --- | --- |
| META II | 구문 지향 번역 규칙과 가상 기계 | 컴파일러 생성과 자기 기술 |
| OMeta | 임의의 데이터에 대한 패턴 매칭 | 파싱과 구조 변환의 통합 |
| Ohm | 문법과 별도로 정의하는 의미 연산 | 문법 재사용과 분석 도구 제작 |
| Racket / Beautiful Racket | 리더, 구문 객체, 매크로, 모듈 | 호스트 언어 안에서 새 언어 구축 |
| Programming Languages Zoo | OCaml로 작성한 작은 구현들의 모음 | 계산 모델과 구현 기법 비교 |
| EOPL | 인터프리터를 점진적으로 변형하는 교육 방식 | 언어 기능의 의미와 상호작용 분석 |
| Rascal / Spoofax | 언어 분석·변환 도구 또는 언어 워크벤치 | 언어 도구와 개발 환경 구축 |
| GraalVM Truffle | 실행 노드, 특수화, 런타임 연동 | 고성능 실행과 언어 간 상호운용 |
| MetaFrog | JavaScript 패턴 라이브러리와 웹 실험 환경 | 공통 문법 도구로 서로 다른 실행 모델 비교 |

## 2. 기술적 계보: 번역 규칙에서 범용 패턴으로

### META II — 작은 코어와 부트스트래핑

Val Schorre가 1964년에 발표한 META II는 구문을 인식하는 규칙과 출력을 생성하는 지시를 함께 기술하는 메타컴파일러다. 규칙을 기계가 실행할 수 있는 명령으로 번역하고, 그 기계를 이용해 다른 컴파일러를 구축한다. 특히 META II 자체를 META II로 기술할 수 있다는 점이 중요하다. 초기 구현을 확보한 뒤 그 구현으로 다음 버전의 컴파일러를 생성하는 부트스트래핑이 가능해진다.

MetaFrog 역시 작은 기반 위에 여러 언어를 올린다. 그러나 현재 패턴의 정의와 실행은 JavaScript에 의존한다. Flow가 GLSL을 생성한다는 사실과 MetaFrog가 자기 자신의 정의를 처리할 수 있다는 주장은 별개다. 전자는 구현되어 있고 후자는 아직 연구 과제다.

참고: [Schorre, META II: A Syntax-Oriented Compiler Writing Language (1964)](https://doi.org/10.1145/800257.808896) · [James M. Neighbors, Tutorial on Metacompilers](https://www.bayfronttechnologies.com/mc_tutorial.html)

### PEG와 OMeta — 파서와 트리 변환기의 공통 기반

Bryan Ford의 PEG는 대안에 우선순위를 부여한다. `A / B`에서 A가 성공하면 B는 시도하지 않는다. MetaFrog의 `or`도 이 규칙을 따른다. 예컨대 `[or("a", "ab"), "c"]`는 `"abc"`에 실패한다. 첫 대안 `"a"`가 성공한 뒤 다음 패턴이 실패해도 이미 확정한 선택으로 돌아가지 않기 때문이다. 이런 선택 규칙이 같다는 사실만으로 구현의 성능이나 메모리 특성까지 같아지는 것은 아니다.

Alessandro Warth와 Ian Piumarta의 OMeta는 패턴의 입력을 문자에 한정하지 않았다. 문자열에서 구문 트리를 만들고, 그 트리의 구조를 다시 인식해 다른 트리나 코드로 변환하는 작업을 공통 문법 체계로 표현한다. 이 일반화가 MetaFrog에 가장 직접적인 기술적 비교점이다.

| 설계 차원 | OMeta/JS | 현재 MetaFrog |
| --- | --- | --- |
| 규칙 표현 | 전용 문법과 호스트 언어의 액션 | JavaScript 값과 조합 함수 |
| 재사용 | 매개변수화된 규칙과 문법 상속 | 함수, 모듈, 패턴 조합 |
| 입력 | 문자와 구조화된 데이터 | 문자열, 토큰 배열, 객체, 단일 값 |
| 변환 | 문법 안의 의미 액션 | `map`과 `capture` 콜백 |
| 좌재귀 | 좌재귀 처리 지원 | 같은 위치의 재귀 진입을 감지해 오류 처리 |
| 실행 준비 | OMeta 문법을 번역하는 단계 | JavaScript 모듈에서 패턴을 직접 구성 |

전용 문법을 생략하면 언어 사용자는 별도 도구 없이 JavaScript 함수로 규칙을 생성할 수 있다. 반대로 호스트 함수 내부에 숨은 동작은 문법만 보고 분석하기 어렵다. 특히 `map`의 콜백이 부분 매칭 도중 실행되면 상위 규칙이 나중에 실패해도 외부 부작용은 되돌릴 수 없다. 간결한 구현과 정적 분석 가능성 사이의 절충이다.

참고: [Ford, Parsing Expression Grammars (2004)](https://bford.info/pub/lang/peg/) · [Warth & Piumarta, OMeta: an Object-Oriented Language for Pattern Matching (2007, PDF)](https://tinlizzie.org/~awarth/papers/dls07.pdf)

### Ohm — 문법과 의미론의 분리

Ohm은 문법에서 의미 액션을 분리한다. 같은 문법에 구문 트리 생성, 평가, 출력 같은 연산을 독립적으로 연결할 수 있다. Ohm Editor는 입력에 규칙이 적용되는 과정을 시각화한다. 반면 MetaFrog의 예제는 패턴에 `map`을 붙여 필요한 값을 즉시 만들고, 결과를 개별 실행기나 컴파일러로 넘기는 경우가 많다.

차이는 관찰 대상에서도 드러난다. Ohm Editor에서는 **어떤 규칙이 이 입력을 인식했는가**를 살핀다. MetaFrog의 Forth와 Flow에서는 **인식된 프로그램이 어떤 스택 상태나 GPU 코드를 만드는가**를 살핀다. 현재 MetaFrog에는 모든 언어에 공통으로 적용되는 파싱 추적기가 없다.

참고: [Ohm 문서](https://ohmjs.org/docs/intro) · [Ohm Editor](https://ohmjs.org/editor/)

## 3. 교육적 계보: 언어를 만들어 언어를 이해하기

### Racket과 Beautiful Racket — 언어 제작을 교육 단위로

Racket은 입력을 구문 객체로 읽는 리더, 위생적 매크로, 모듈 시스템을 통해 언어의 표기와 확장 규칙을 바꿀 수 있다. Matthew Butterick의 Beautiful Racket은 이 기반 위에서 Stacker, Brainfuck, BASIC, JSONic, HDL 같은 언어를 구현한다. 하나의 도구로 성격이 다른 언어를 완성해 보는 구성은 MetaFrog와 가장 가깝다.

Stacker와 MetaFrog의 Forth를 비교하면 구현 전략의 차이가 선명하다. Stacker에서는 입력을 Racket이 확장하고 실행할 수 있는 형태로 바꾸는 과정이 핵심이다. Forth에서는 Word 사전과 데이터 스택을 JavaScript로 직접 구성한다. 전자는 호스트 언어의 확장 장치를, 후자는 가상 기계의 상태 변화를 학습자에게 노출한다.

참고: [Racket Guide: Creating Languages](https://docs.racket-lang.org/guide/languages.html) · [Beautiful Racket](https://beautifulracket.com/) · [Stacker](https://beautifulracket.com/stacker/intro.html)

### Programming Languages Zoo — 여러 계산 모델의 수평 비교

Andrej Bauer의 Programming Languages Zoo는 서로 다른 언어 개념을 설명하는 작은 OCaml 구현을 모았다. 여기서 비교의 단위는 파서의 기능 수가 아니라 표현식, 환경, 값, 평가기의 관계다. 공통 구현 언어를 사용하면 호스트 언어의 차이를 줄이고 각 계산 모델이 요구하는 자료구조에 집중할 수 있다.

MetaFrog 역시 언어마다 실행에 필요한 상태가 어떻게 달라지는지 보여준다. LOGO에는 위치와 방향이, Forth에는 스택과 사전이, Prolog에는 변수 바인딩과 남은 목표가 필요하다. 이 관점에서 여섯 예제는 라이브러리 사용법을 반복하는 대신 서로 다른 실행 구조를 비교하는 사례집이 된다.

참고: [Programming Languages Zoo](https://plzoo.andrej.com/)

### EOPL과 PLAI — 하나의 의미론을 수직으로 심화하기

Essentials of Programming Languages(EOPL)는 인터프리터를 변형하며 환경, 저장소, 연속, 타입 시스템 등의 개념을 분석한다. Programming Languages: Application and Interpretation(PLAI) 역시 언어의 동작에 대한 가설을 세우고 구현과 실행을 통해 검토한다.

MetaFrog가 현재 여러 패러다임을 수평으로 비교한다면, 이 교재들은 하나의 언어 기능을 추가했을 때 기존 평가 규칙이 어떻게 바뀌는지 깊게 추적한다. 예를 들어 Picotalk의 메시지 전송을 일반 객체와 메서드 탐색으로 확장한다면, 수신자와 메서드 환경의 관계를 설명하는 수직적 사례가 된다.

참고: [EOPL](https://eopl3.com/) · [PLAI](https://www.plai.org/)

## 4. 산업용 도구와의 경계

Rascal은 소스 분석과 변환을 위한 메타프로그래밍 언어이고, Spoofax는 문법과 이름 해석 등 언어 정의를 개발 도구에 연결하는 워크벤치다. 두 프로젝트는 파싱 이후에도 분석과 편집에 필요한 언어 지식을 재사용하는 문제를 다룬다.

GraalVM의 Truffle은 다른 층을 공통화한다. 언어 구현자가 실행 노드와 특수화 규칙을 정의하면 런타임과 컴파일러가 실행 최적화에 활용한다. 이 접근은 여러 언어가 실행 인프라를 공유하도록 한다. MetaFrog의 Flow가 GPU에서 동작하는 이유는 Flow 전용 컴파일러가 GLSL을 생성하기 때문이다. 이 최적화가 다른 다섯 언어에 자동으로 적용되지는 않는다.

참고: [Rascal](https://www.rascal-mpl.org/) · [Spoofax](https://spoofax.dev/) · [Truffle Language Implementation Framework](https://www.graalvm.org/latest/graalvm-as-a-platform/language-implementation-framework/)

## 5. MetaFrog의 실제 아키텍처

현재 코어는 외부 런타임 의존성이 없는 JavaScript 패턴 라이브러리다. `match`는 전체 입력의 일치 여부를 판단하고, `or`, `many`, `not`, `lazy`는 인식 규칙을 조합한다. `capture`와 `map`은 인식한 값을 구조화한다. 이 계층까지는 공통이지만 토큰화, 중간 표현, 평가 전략은 언어마다 다르다.

| 응용 언어 | 패턴으로 인식하는 구조 | 언어별 실행 모델과 관찰 대상 |
| --- | --- | --- |
| [LOGO](#examples/logo) | 중첩된 명령과 반복 블록 | 명령 트리 순회 → 거북이의 경로 |
| [Forth](#examples/forth) | 숫자와 Word의 열 | 사전 조회와 스택 연산 → 픽셀 밝기 |
| [Prolog](#examples/prolog) | 사실, 규칙, 질의 | 평면 항의 통일화와 깊이 우선 탐색 → 변수 바인딩 |
| [Picotalk](#examples/picotalk) | 단항·이항 메시지 열 | 숫자 수신자와 메서드 조회 → 전송 기록 |
| [L-system](#examples/lsystem) | 공리, 각도, 세대 수, 치환 규칙 | 세대별 병렬 재작성 → 가지 구조 |
| [Flow](#examples/flow) | 선언, 파이프라인, 수식 | 데이터플로 그래프 → GLSL → WebGL 2 |

특히 Forth와 Flow는 같은 종류의 시각적 결과를 전혀 다른 방식으로 만든다. Forth에서는 픽셀마다 프로그램을 해석하며 스택을 갱신한다. Flow에서는 노드 연결을 분석해 셰이더 코드를 생성하고, GPU가 각 프래그먼트를 평가한다. 이 대비를 통해 인터프리터와 컴파일러의 차이를 결과 이미지가 아닌 **프로그램을 언제 어떤 표현으로 바꾸는가**라는 관점에서 살펴볼 수 있다.

## 6. 범용 메타언어로 확장할 때의 연구 과제

OMeta와의 가장 생산적인 비교는 파싱을 마친 뒤에도 같은 추상화를 얼마나 재사용할 수 있는가에 있다. 다음은 별도 API를 추가하지 않고 현재 코어의 객체 패턴으로 덧셈 트리의 평가 규칙을 기술한 예다.

```js
import { match, map, capture, or } from "./src/index.js"

const rules = or(
  map({ type: "Number", value: capture("n") },
      (_, { n }) => n),
  map({ type: "Add", left: capture("a"), right: capture("b") },
      (_, { a, b }) => evaluate(a) + evaluate(b))
)

function evaluate(tree) {
  const result = match(rules, tree)
  if (!result.ok) throw Error("알 수 없는 구문 노드")
  return result.value
}

evaluate({
  type: "Add",
  left: { type: "Number", value: 12 },
  right: { type: "Number", value: 3 }
}) // 15
```

노드의 형태와 규칙 선택은 MetaFrog가 담당하지만 재귀 호출, 덧셈, 오류 처리는 JavaScript에 남는다. 이 경계를 기준으로 세 가지 확장 방향을 검토할 수 있다.

1. **구조 변환의 재사용.** 같은 트리에 평가, 상수 접기, 코드 생성을 각각 적용할 때 반복되는 순회와 캡처 처리를 얼마나 줄일 수 있는가?
2. **실행 과정의 관찰.** 언어별 스택이나 그래프뿐 아니라 패턴 선택, 실패 위치, 캡처 복구를 공통 형식으로 기록할 수 있는가?
3. **코어의 경량성.** 문법 분석이나 실행 추적 기능을 선택 모듈로 제공하면서 현재의 단일 파일 사용 방식을 유지할 수 있는가?

## 7. 종합 평가

MetaFrog의 기술적 위치는 JavaScript에 내장된 패턴 조합 라이브러리, 교육적 위치는 작은 언어의 비교 사례집, 실험 환경으로서의 위치는 브라우저에서 실행 과정을 관찰하는 도구다. 세 역할을 한 프로젝트에서 연결한다는 점에 의의가 있다.

따라서 선행 사례와 비교할 때 중요한 기준은 구현한 언어의 개수보다 **한 언어에서 배운 추상화를 다른 실행 모델에 얼마나 명료하게 옮길 수 있는가**다. 파싱 이후의 의미론까지 공통화할 때도 각 언어의 고유한 계산 방식이 보존되는지가 다음 설계의 판단 기준이 된다.
