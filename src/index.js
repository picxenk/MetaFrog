const tag = Symbol("matcher")
const op = (kind, ...args) => ({[tag]:kind,args})
export const or = (...ps) => op("or",...ps)
export const many = p => op("many",p)
export const not = p => op("not",p)
export const capture = (...args) => op("capture",...args)
export const map = (p,f) => op("map",p,f)
export const lazy = factory => op("lazy",factory)
const cache = new WeakMap()

export function match(pattern,input){
  function stream(data,path){
    const text = typeof data === "string"
    const size = text || Array.isArray(data) ? data.length : 1
    const active = new Map()
    function run(p,i,c,whole=false){
      const unit = text ? Array.from(data.slice(i,i+2))[0] : Array.isArray(data)?data[i]:data
      const yes = (value,end=i+1,caps=c)=>({ok:true,value,end,caps})
      const fail = (expected,at=i)=>({ok:false,at,path,expected:[expected]})
      const step = text ? unit?.length : 1
      const a = p?.[tag] && p.args
      switch(p?.[tag]){
        case "or": {
          let best
          for(const alt of a){
            const r=run(alt,i,c,whole)
            if(r.ok)return r
            const position=e=>e.path[path.length] ?? e.at
            if(!best || position(r)>position(best))best=r
            else if(r.at===best.at && JSON.stringify(r.path)===JSON.stringify(best.path))
              best.expected=[...new Set([...best.expected,...r.expected])]
          }
          if(!best)throw Error("Empty choice")
          return best
        }
        case "many": {
          const values=[]
          while(true){
            const r=run(a[0],i,c)
            if(!r.ok)return yes(values,i,c)
            if(r.end===i)throw Error("Empty repetition")
            values.push(r.value); i=r.end; c=r.caps
          }
        }
        case "not": return run(a[0],i,c,whole).ok?fail("negative assertion"):yes(undefined,i)
        case "capture": {
          const r=a.length>1?run(a[1],i,c,whole):whole?yes(data,size):
            i<size?yes(unit,i+step):fail("value")
          if(r.ok)r.caps={...r.caps,[a[0]]:r.value}
          return r
        }
        case "map": {
          const r=run(a[0],i,{},whole)
          return r.ok?yes(a[1](r.value,r.caps),r.end):r
        }
        case "lazy": {
          if(active.get(p)===i)throw Error("Left recursion")
          const prev=active.get(p)
          active.set(p,i)
          if(!cache.has(p))cache.set(p,a[0]())
          const r=run(cache.get(p),i,c,whole)
          active.set(p,prev)
          return r
        }
      }
      if(Array.isArray(p)){
        const values=[]
        for(const part of p){
          const r=run(part,i,c)
          if(!r.ok)return r
          values.push(r.value); i=r.end; c=r.caps
        }
        return yes(values,i,c)
      }
      if(p instanceof RegExp){
        const re=new RegExp(text?p.source:`(?:${p.source})(?![\\s\\S])`,p.flags.replace(/[gy]/g,"")+"y")
        re.lastIndex=text?i:0
        const m=typeof unit==="string"||text?re.exec(text?data:unit):null
        return m && m.index===re.lastIndex-m[0].length && m.index===(text?i:0)
          ?yes(m[0],text?re.lastIndex:i+1):fail(String(p))
      }
      if(p && typeof p==="object"){
        if(![Object.prototype,null].includes(Object.getPrototypeOf(p)))throw Error("Invalid pattern")
        if(!unit || typeof unit!=="object" || Array.isArray(unit))return fail("object")
        for(const k of Object.keys(p)){
          if(!Object.hasOwn(unit,k))return fail(k)
          const r=stream(unit[k],[...path,...(Array.isArray(data)?[i]:[]),k])(p[k],c,true)
          if(!r.ok)return r
          c=r.caps
        }
        return yes(unit,i+1,c)
      }
      if(typeof p==="function")throw Error("Invalid pattern")
      if(text && typeof p==="string" && data.startsWith(p,i))return yes(p,i+p.length)
      return i<size && Object.is(unit,p)?yes(unit,i+step):fail(typeof p==="string"?JSON.stringify(p):String(p))
    }
    return (p,c,whole)=>{
      const r=run(p,0,c,whole)
      return r.ok && r.end!==size?{ok:false,path,at:r.end,expected:["<end>"]}:r
    }
  }
  const r=stream(input,[])(pattern,{})
  return r.ok?{ok:true,value:r.value}:r
}
