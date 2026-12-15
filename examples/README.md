# 매뉴얼 예제

프로젝트 루트에서 `npm start` 후 http://127.0.0.1:8080/examples/ 에서 그래픽 예제의 HTML을 연다.
콘솔 예제는 `node examples/basic/01-match.js`처럼 실행한다.
LOGO와 Forth는 파일명 뒤에 따옴표로 묶은 프로그램을 전달하거나, 그래픽 페이지 주소에 `?source=X`처럼 입력을 지정할 수 있다.
각 파일은 앞 단계 없이 실행된다. 매뉴얼 변경 후 `node examples/export.js`를 실행하면 생성 파일을 덮어쓴다.

## basic

- [첫 번째 매칭](basic/01-match.js)
- [시퀀스와 정규식](basic/02-sequence.js)
- [선택과 반복](basic/03-choice.js)
- [결과 변환](basic/04-map.js)
- [객체와 캡처](basic/05-capture.js)
- [부정 검사](basic/06-not.js)
- [재귀 패턴](basic/07-lazy.js)
- [종합 실습](basic/08-simplify.js)

## logo

- [토큰 나누기](logo/01-tokens.js)
- [전진 명령](logo/02-forward.js)
- [회전과 순서](logo/03-turn.js)
- [반복문](logo/04-repeat.js)
- [거북이 실행기](logo/05-turtle.js) · [화면](logo/05-turtle.html)
- [나만의 패턴](logo/06-flower.js) · [화면](logo/06-flower.html)

## forth

- [숫자와 Word](forth/01-tokens.js)
- [데이터 스택](forth/02-stack.js)
- [후위 계산](forth/03-arithmetic.js)
- [스택 조작](forth/04-shuffle.js)
- [명령 사전](forth/05-dictionary.js)
- [사용자 정의](forth/06-definitions.js)
- [좌표와 밝기](forth/07-pixel.js)
- [픽셀 셰이더](forth/08-gradient.js) · [화면](forth/08-gradient.html)
- [절차적 무늬](forth/09-patterns.js) · [화면](forth/09-patterns.html)
- [시간과 움직임](forth/10-animation.js) · [화면](forth/10-animation.html)
