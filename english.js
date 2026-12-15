const lessons=[
["First match","Your first pattern","match(pattern, input) checks the entire input. For literal strings, spaces and punctuation matter.",'Change input to "hello!" and check which position at points to.'],
["Sequences","Combine patterns in order","An array matches each pattern in sequence. Regular expressions start at the current position. The result is an array of matched values.","Change [a-z] to [a-z0-9] and try @fox7."],
["Choice and repetition","Choose between alternatives","or selects the first successful pattern. many repeats it until it fails, collecting zero or more matches.",'Add "fox" to or and try "foxdog".'],
["Transform values","Convert text to numbers","map returns the result of a function after a successful match. Here it converts two strings to numbers before adding them.","Replace + with * in both the pattern and input, then update the calculation."],
["Captures","Name a matched value","Object patterns check only the specified properties. The second argument of the map callback holds the named captures.","Add level: 4 to the pattern and compare the results."],
["Lookahead","Check without consuming","not succeeds only when the inner pattern fails. The input position stays the same.",'Try "adminfox" and identify why it fails.'],
["Recursion","Read nested parentheses","lazy resolves a pattern on first use. Here the pattern consumes an opening parenthesis before referring to itself.","Remove one closing parenthesis and check the error position."],
["Tree rewriting","Simplify an addition tree","Build an addition tree from tokens, then match it as an object. If the right operand is zero, keep only the left operand.","Change the last line to return tree to inspect the original structure."],
["Tokenization","Split LOGO into tokens","The LOGO input appears above the JavaScript implementation. Convert it to uppercase, then separate words and brackets.","Remove spaces around brackets as in [fd 30]. Check that the brackets remain separate tokens."],
["Move forward","Build a command object","The tokenizer from the previous step is in the shared code. Convert the distance to a number and combine it with FD.",'Add "GO" to or and enter GO 80.'],
["Turning","Read a sequence of commands","RT turns clockwise. Use or to choose between moving and turning, then many to build a list of commands.","Change RT 90 to RIGHT 120 and check n in the second command."],
["Loops","Nest commands in REPEAT","The same program rule applies inside brackets. Use lazy to defer the reference and store the nested commands in body.","Try REPEAT 2 [REPEAT 3 [FD 50 RT 120] RT 30] and inspect the nested body."],
["Interpreter","Draw a square from a command tree","The interpreter calls forward or right and recursively executes the body of repeat. The turtle starts facing up.","Set the repeat count to 3 and turn by 120 degrees to draw an equilateral triangle."],
["Nested loops","Draw a flower with nested loops","The inner loop draws a square. The outer loop changes direction before drawing the next one.","Try 12 outer repetitions with 30-degree turns. Compare the drawing with its AST."],
["Numbers and words","Design a small Forth grammar","This dialect uses integers and words separated by whitespace. Try the integer pattern first and keep other tokens as strings.","Enter -5 dup * and compare the token types."],
["Data stack","Take the last value off the stack","The last array element is the top of the stack. pop removes it and throws an error if the stack is empty.","Reorder the numbers and predict the value of top."],
["Postfix notation","Place operators after operands","3 4 + pushes 3 and 4, then adds them. For subtraction, the first value popped is the right operand.","Compare 10 3 - 2 * with 10 3 2 * -."],
["Stack operations","Duplicate, swap and drop","DUP copies the top value, SWAP exchanges the top two, and DROP removes the top value. Each row shows the word followed by the resulting stack.","Run 5 DUP * and trace how it produces a square."],
["Dictionary","Register new operations","ops stores binary operations and moves holds words that manipulate the stack directly. step looks up a word by name.","Add MIN and evaluate 3 8 MIN DOUBLE."],
["Definitions","Define a new word","The interpreter registers : name body ; definitions before execution. Calling a defined word recursively executes its body.","Add : CUBE DUP SQUARE * ; and run 3 CUBE."],
["Coordinates","Compute one pixel","X and Y push coordinates from 0 to 255. Each pixel starts with an empty stack. The low eight bits of the final number determine brightness.","Try X Y - and check how a negative value maps to brightness."],
["Pixel shader","Run a program at every pixel","render calls pixel at each position on a 256 × 256 grid. Brightness ranges from black (0) to white (255). Click a pixel to inspect its stack trace.","Compare the gradients for X, Y and X Y +."],
["Patterns","Generate patterns with math","XOR sets bits where the inputs differ. MOD returns a remainder. SQRT lets you compute distance from the center.","Run : S DUP * ; X 128 - S Y 128 - S + SQRT 32 MOD 8 * to draw concentric rings."],
["Animation","Add time as an input","When the second argument to render is true, T increases each frame. Adding time to the coordinates moves the bands of brightness.","Insert 3 * after T to change the speed. Pause and click a pixel to inspect its value."]
]
const descriptions={
  logo:["Draw a flower with LOGO","FD moves forward and RT turns clockwise. Change the outer repeat count and turn angle to adjust the petals."],
  forth:["Animated pixel shader","X and Y are pixel coordinates, and T represents time. Try X Y XOR for a bitwise pattern."],
  prolog:["Infer family relationships","Lowercase names are constants and uppercase names are variables. The interpreter searches facts and rules for solutions. Try ?- ancestor(X, sol). as the final line."],
  picotalk:["Send messages to numbers","Picotalk is a minimal Smalltalk dialect. Unary messages (squared, sqrt, doubled, negated, abs, odd, even) run first, then arithmetic runs left to right. Separate expressions with periods."],
  lsystem:["Grow a tree from rules","Each generation rewrites all symbols at once. F moves forward, + and - turn, and [ and ] save and restore position and direction. Vary angle and steps."],
  flow:["Connect visual nodes with text","Connect sources and effects with |. Choose a preset or edit the code to update the graph and live image."]
}
export function translateLessons(items){
  items.forEach((item,i)=>{
    const [short,title,intro,task]=lessons[i]
    item.splice(0,3,short,title,intro)
    item[4]=task
    for(const key of [3,6])if(item[key])item[key]=translateCode(item[key])
  })
}
export function translateApps(apps){
  for(const [name,copy] of Object.entries(descriptions))apps[name].splice(1,2,...copy)
}
const messages={
  "패턴과 입력 비교하기":"Compare the pattern and input","안녕, ":"Hello, ","여우":"Fox",
  "스택 부족":"Stack underflow","모르는 Word":"Unknown word",": 이름 본문 ; 형식 필요":"Expected : name body ;",
  "호출 깊이 초과":"Call depth exceeded","스택에 유한한 숫자가 하나만 남아야 합니다.":"Leave exactly one finite number on the stack.",
  "그리기 범위 초과":"Drawing limit exceeded","밝기":"Brightness","return match(패턴, 입력)으로 결과를 반환하세요.":"Return a result with return match(pattern, input).",
  "결과:":"Result:","토큰 ":"Token ","숫자와 메시지를 확인하세요.":"Check numbers and messages.","메시지를 처리할 수 없어요":"Cannot handle message",
  "사실과 규칙 뒤에 ?- 질문. 을 적어 주세요.":"End the facts and rules with ?- query.","탐색 한도 초과":"Search limit exceeded",
  "axiom, angle, steps와 규칙 사이에 공백을 넣어 주세요.":"Separate axiom, angle, steps and rules with spaces.",
  "세대는 12 이하, 각도는 유한한 숫자로 설정하세요.":"Use at most 12 generations and a finite angle.","세대 수를 줄여 주세요.":"Reduce the generation count.",
  "여는 괄호가 없습니다.":"Missing opening bracket.","닫는 괄호가 없습니다.":"Missing closing bracket.",
  "세대 · 기호 ":" generations · ","개 · 선분 ":" symbols · ","실행 시간 초과":"Execution timed out","실행 오류":"Execution error",
  "입력을 4000자 이내로 줄여 주세요.":"Use at most 4,000 characters.","구문 확인":"Syntax error","끝":"end"," 부근":" (near this token)",
  "입력할 수 있는 최댓값은 1,000,000입니다.":"The maximum value is 1,000,000.","숫자 또는 time, mouse.x, mouse.y가 필요해요":"Expected a number, time, mouse.x or mouse.y",
  "노드 수는 최대 48개입니다.":"Use at most 48 nodes.","중복된 연결을 줄여 주세요.":"Reduce repeated connections.","먼저 정의할 노드":"Undefined node",
  "out은 마지막에 한 번만 사용하세요.":"Use out once at the end.","인자 ":"expected ","개가 필요합니다.":" arguments.","알 수 없는 소스":"Unknown source",
  "out은 변수에 할당할 수 없습니다.":"Cannot assign out to a variable.","팔레트":"Palette","알 수 없는 효과":"Unknown effect","이미 정의한 이름":"Name already defined",
  "연결 끝에 | out을 붙여 주세요.":"End the pipeline with | out.","출력 노드 | out이 필요합니다.":"Missing output node: | out.",
  "WebGL 2가 필요합니다. AST와 GLSL은 아래에서 확인할 수 있습니다.":"WebGL 2 is required. The AST and GLSL are available below."
}
export function translateCode(text){
  for(const [k,v] of Object.entries(messages))text=text.replaceAll(k,v)
  return text.replace(/(\d+)개$/,"$1 segments").replace("segments.length}개","segments.length} segments")
}
export function listing(id,source){
  if(id==="logo"||id==="forth"){
    const [title,,intro,task]=lessons[id==="logo"?13:23]
    source=[`// ${title}`,`// ${intro}`,`// Exercise: ${task}`,...source.split("\n").slice(3)].join("\n")
  }
  return translateCode(source)
}
export function translateDemo(doc,id){
  if(!doc?.querySelector("form"))return
  doc.documentElement.lang="en"
  doc.title=doc.querySelector("h1").textContent=id==="logo"?"Nested loops":"Animation"
  doc.querySelector("input").setAttribute("aria-label","Program")
  doc.querySelector("button").textContent="Run"
  const param=doc.createElement("input")
  param.type="hidden";param.name="lang";param.value="en"
  doc.querySelector("form").append(param)
  const result=doc.querySelector("pre")
  result.textContent=translateCode(result.textContent)
}
export async function translatePage(){
  const res=await fetch("content.en.html")
  if(!res.ok)throw Error("Unable to load English documentation")
  const doc=new DOMParser().parseFromString(await res.text(),"text/html")
  for(const id of ["about","setup","reading","cheatsheet"])document.getElementById(id).replaceWith(doc.getElementById(id))
  document.documentElement.lang="en"
  document.querySelector(".aiNotice").innerHTML="All code and documentation in this project were created with <b>GPT-6.3 Astra</b>. They may contain errors. Review them before use."
  const labels={
    "소개":"Overview","설치":"Setup","튜토리얼":"Tutorial","예제":"Examples","더 읽어보기":"Further reading",
    "☷　API 레퍼런스":"☷　API reference","API 레퍼런스":"API reference","응용 예제":"Applications",
    "초기화":"Reset","▶ 실행":"▶ Run","구현 코드 보기":"View implementation","JS 다운로드 ↓":"Download JS ↓",
    "MetaFrog 기초":"MetaFrog basics","LOGO 만들기":"Build LOGO","학습 과정":"Course","현재까지 만든 공통 코드":"Shared code from previous steps",
    "↺　초기화":"↺ Reset","▶　실행":"▶ Run","실행 결과":"Output","AST 보기":"View AST","✦　실습 과제":"✦ Exercise","←　이전":"← Previous","닫기 ×":"Close ×",
    "픽셀 개구리":"Pixel frog","예제 프로그램":"Example program","그래픽 예제":"Graphics demo","예제 초기화":"Reset example","예제 코드":"Example code","LOGO 프로그램":"LOGO program"
  }
  const nodes=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
  while(nodes.nextNode()){
    const n=nodes.currentNode,key=n.data.trim()
    if(Object.hasOwn(labels,key))n.data=n.data.replace(key,labels[key])
  }
  for(const attr of ["aria-label","title"])for(const el of document.querySelectorAll(`[${attr}]`)){
    const key=el.getAttribute(attr)
    if(Object.hasOwn(labels,key))el.setAttribute(attr,labels[key])
  }
}
