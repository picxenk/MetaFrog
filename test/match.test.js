import test from "node:test"
import assert from "node:assert/strict"
import {match,map,many,capture,or,not,lazy} from "../src/index.js"
test("choice and rollback",()=>{
  assert.equal(match([or("a","ab"),"c"],"abc").at,1)
  assert.deepEqual(match(map(or([capture("x"),"x"],"ab"),(_,c)=>c),"ab").value,{})
  assert.equal(match([not("b"),"a"],"a").ok,true)
  assert.throws(()=>match(many(""),""))
})
test("structures",()=>{
  const p=map({args:capture("xs"),n:/\d+/},(_,c)=>c.xs)
  assert.deepEqual(match(p,{args:[1,2],n:"2"}).value,[1,2])
  assert.equal(match(/\d+/,["2x"]).ok,false)
  assert.equal(match({x:undefined},{}).ok,false)
  assert.deepEqual(match(many(capture("x")),"🙂a").value,["🙂","a"])
})
test("recursive grammar",()=>{
  const p=lazy(()=>or("x",["(",p,")"]))
  assert.ok(match(p,"((x))").ok)
  const bad=lazy(()=>bad)
  assert.throws(()=>match(bad,""))
})
