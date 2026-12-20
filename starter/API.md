# MetaFrog · named exports from `./metafrog.mjs`

`match(pattern, input)` checks the entire input. It returns `{ok:true, value}`
or `{ok:false, at, path, expected}`. `at` is a zero-based position in the
input at `path`. Use `result.ok` before reading `result.value`.

| Pattern | Meaning |
| --- | --- |
| `"FD"` | Literal text or one exact token |
| `/\d+/` | Match at the current text position, or one entire string token |
| `[a, b]` | Sequence; returns an array of values |
| `{op: "color"}` | Match specified properties; allow extra keys |
| `map(p, (value, captures) => …)` | Transform a match |
| `or(a, b)` | First successful alternative |
| `many(p)` | Zero or more; each success must consume input |
| `capture("x", p)` | Name a match for the enclosing map; omit `p` for one value |
| `not(p)` | Succeed if `p` fails, without consuming input |
| `lazy(() => p)` | Deferred pattern for recursion; avoid left recursion |

```js
import { match, map } from "./metafrog.mjs"
const number = map(/\d+/, Number)
match(["FD", number], ["FD", "80"]) // {ok:true, value:["FD", 80]}
```
