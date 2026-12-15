import {match,map,many,capture} from "../src/index.js"
const number=map(/\d+/,Number)
const expr=map([number,many(["+",number])],([n,rest])=>
  rest.reduce((left,[,right])=>({type:"Add",left,right}),n))
const simplify=map({type:"Add",left:capture("x"),right:0},(_,c)=>c.x)
const parsed=match(expr,"12+3+0")
console.log(parsed,match(simplify,parsed.value))
