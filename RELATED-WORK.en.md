# MetaFrog and the history of language implementation tools

**How common is it to build several example languages on top of one metalanguage?**

Building many languages on a shared foundation has a long history in compiler research and programming language education. What varies is the layer they share. OMeta provides pattern matching, Racket provides language extension mechanisms, and Truffle provides execution and optimization infrastructure. Educational collections approach the same question by comparing interpreters, sometimes without a common engine.

The closest parallels to MetaFrog are **OMeta’s generalized pattern matching**, **Beautiful Racket’s approach to building languages**, and **Programming Languages Zoo’s comparative approach**. MetaFrog combines them with interactive experiments in a browser. This is a qualitative comparison of representative projects, not a survey that establishes how rare or original the combination is.

## 1. What do implementations share?

A metalanguage describes the rules of another language. A language implementation framework provides tools to process or execute those rules. A textbook or example collection determines which implementations to compare and in what order. These roles explain why different parts of MetaFrog have different precedents.

| Project | Shared foundation | Purpose |
| --- | --- | --- |
| META II | Syntax-directed translation and a virtual machine | Compiler generation and self-description |
| OMeta | Pattern matching over arbitrary data | Unified parsing and structural transformation |
| Ohm | Semantic operations separate from grammar | Grammar reuse and analysis tools |
| Racket / Beautiful Racket | Readers, syntax objects, macros and modules | Building new languages within a host |
| Programming Languages Zoo | Small OCaml implementations | Comparing computational models |
| EOPL | Incremental changes to interpreters | Analyzing language features and their interactions |
| Rascal / Spoofax | Analysis and transformation tools or a language workbench | Building language tools and development environments |
| GraalVM Truffle | Execution nodes, specialization and runtime integration | Performance and interoperability |
| MetaFrog | JavaScript patterns and a browser playground | Comparing execution models with shared syntax tools |

## 2. From translation rules to general patterns

### META II — a small core and bootstrapping

Val Schorre’s 1964 META II metacompiler combines syntax recognition with instructions for generating output. Rules translate into instructions for a machine that can in turn build other compilers. Crucially, META II can describe itself. Given an initial implementation, it can generate the next version of its own compiler, a process known as bootstrapping.

MetaFrog also supports several languages on a small foundation, but JavaScript still defines and executes its patterns. Flow generates GLSL; that does not mean MetaFrog can process its own definition. The latter remains an open design question.

References: [Schorre, META II: A Syntax-Oriented Compiler Writing Language (1964)](https://doi.org/10.1145/800257.808896) · [James M. Neighbors, Tutorial on Metacompilers](https://www.bayfronttechnologies.com/mc_tutorial.html)

### PEG and OMeta — a common basis for parsing and tree transformation

Bryan Ford’s parsing expression grammars give alternatives a priority. In `A / B`, if A succeeds, B is never tried. MetaFrog’s `or` follows this rule. For instance, `[or("a", "ab"), "c"]` fails on `"abc"`. Once `"a"` succeeds, a later failure does not reopen the choice. Sharing this rule does not imply identical performance or memory use.

Alessandro Warth and Ian Piumarta’s OMeta extends pattern matching beyond characters. A single grammar formalism can parse text into a syntax tree, recognize the shape of that tree and transform it into another tree or code. This generalization is the closest technical parallel to MetaFrog.

| Design dimension | OMeta/JS | MetaFrog today |
| --- | --- | --- |
| Rules | Dedicated syntax and host actions | JavaScript values and combinators |
| Reuse | Parameterized rules and grammar inheritance | Functions, modules and pattern composition |
| Input | Characters and structured data | Strings, token arrays, objects and individual values |
| Transformation | Semantic actions in grammar rules | `map` and `capture` callbacks |
| Left recursion | Supported | Re-entry at the same position raises an error |
| Preparation | Translation of OMeta grammar | Patterns constructed directly in a JS module |

Without a separate syntax, users can generate rules with ordinary JavaScript functions. The tradeoff is that behavior hidden in those functions is harder to analyze statically. A `map` callback may run during a partial match. If an enclosing pattern later fails, external side effects cannot be rolled back.

References: [Ford, Parsing Expression Grammars (2004)](https://bford.info/pub/lang/peg/) · [Warth & Piumarta, OMeta: an Object-Oriented Language for Pattern Matching (2007, PDF)](https://tinlizzie.org/~awarth/papers/dls07.pdf)

### Ohm — separating syntax and semantics

Ohm separates semantic actions from grammar definitions. A single grammar can support independent operations for tree construction, evaluation and printing. The Ohm Editor visualizes how rules match input. MetaFrog examples typically attach `map` to patterns, build the necessary values directly and pass them to an interpreter or compiler.

The tools also focus attention on different questions. The Ohm Editor asks **which rules recognized this input?** Forth and Flow in MetaFrog ask **what stack state or GPU code does the recognized program produce?** MetaFrog currently has no general parser trace shared across all languages.

References: [Ohm documentation](https://ohmjs.org/docs/intro) · [Ohm Editor](https://ohmjs.org/editor/)

## 3. Learning languages by building them

### Racket and Beautiful Racket — language creation as a unit of study

Racket provides readers, syntax objects, hygienic macros and modules for changing language notation and expansion rules. Matthew Butterick’s Beautiful Racket builds Stacker, Brainfuck, BASIC, JSONic and HDL on this foundation. Completing several distinct languages with one toolkit closely parallels MetaFrog’s curriculum.

Stacker and MetaFrog’s Forth illustrate different implementation strategies. Stacker focuses on turning input into forms Racket can expand and execute. Forth directly constructs a word dictionary and data stack in JavaScript. One exposes the extension mechanisms of the host; the other exposes the state transitions of a virtual machine.

References: [Racket Guide: Creating Languages](https://docs.racket-lang.org/guide/languages.html) · [Beautiful Racket](https://beautifulracket.com/) · [Stacker](https://beautifulracket.com/stacker/intro.html)

### Programming Languages Zoo — comparing computational models

Andrej Bauer’s Programming Languages Zoo collects small OCaml implementations illustrating different language concepts. The key comparison is the relationship between expressions, environments, values and evaluators. Using the same host language makes it easier to see which data structures each model requires.

MetaFrog likewise exposes differences in execution state. LOGO needs position and heading, Forth needs a stack and dictionary, and Prolog needs variable bindings and remaining goals. The six examples form a comparative study of execution structures rather than six repetitions of the same library tutorial.

Reference: [Programming Languages Zoo](https://plzoo.andrej.com/)

### EOPL and PLAI — deepening one semantic model

Essentials of Programming Languages (EOPL) varies interpreters to examine environments, stores, continuations and type systems. Programming Languages: Application and Interpretation (PLAI) also tests hypotheses about language behavior through implementation and execution.

Where MetaFrog currently compares paradigms side by side, these books explore how adding one feature changes existing evaluation rules. Extending Picotalk with general objects and method lookup would enable a similar study of receivers and method environments.

References: [EOPL](https://eopl3.com/) · [PLAI](https://www.plai.org/)

## 4. Where industrial tools differ

Rascal is a metaprogramming language for source analysis and transformation. Spoofax is a workbench that connects language definitions, including syntax and name resolution, to development tools. Both address how to reuse language knowledge beyond parsing for analysis and editing.

GraalVM Truffle shares another layer. Language implementers define execution nodes and specializations that the compiler and runtime can use to optimize execution. In MetaFrog, Flow runs on the GPU because its own compiler emits GLSL. That optimization does not automatically extend to the other five languages.

References: [Rascal](https://www.rascal-mpl.org/) · [Spoofax](https://spoofax.dev/) · [Truffle Language Implementation Framework](https://www.graalvm.org/latest/graalvm-as-a-platform/language-implementation-framework/)

## 5. MetaFrog’s architecture

The core is a JavaScript pattern library with no runtime dependencies. `match` checks the entire input. `or`, `many`, `not` and `lazy` compose recognition rules. `capture` and `map` structure the values. Tokenization, intermediate representations and evaluation strategies vary by language.

| Application | Recognized structure | Execution model and observable result |
| --- | --- | --- |
| [LOGO](#examples/logo) | Nested commands and loops | Command tree traversal → turtle path |
| [Forth](#examples/forth) | Numbers and words | Dictionary lookup and stack operations → brightness |
| [Prolog](#examples/prolog) | Facts, rules and queries | Flat-term unification and depth-first search → bindings |
| [Picotalk](#examples/picotalk) | Unary and binary messages | Numeric receivers and method lookup → message trace |
| [L-system](#examples/lsystem) | Axiom, angle, generations and rules | Parallel rewriting → branching geometry |
| [Flow](#examples/flow) | Declarations, pipelines and expressions | Dataflow graph → GLSL → WebGL 2 |

Forth and Flow produce similar visual results by very different means. Forth interprets a program per pixel and updates a stack. Flow analyzes connections, generates shader code and lets the GPU evaluate each fragment. The contrast highlights **when a program is translated and into what representation**, rather than just the resulting image.

## 6. Open questions for a general metalanguage

The most productive comparison with OMeta concerns how much of the same abstraction remains useful after parsing. This example uses existing object patterns to evaluate an addition tree without introducing a new API.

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
  if (!result.ok) throw Error("Unknown syntax node")
  return result.value
}

evaluate({
  type: "Add",
  left: { type: "Number", value: 12 },
  right: { type: "Number", value: 3 }
}) // 15
```

MetaFrog recognizes node shapes and selects rules. JavaScript handles recursion, addition and errors. That boundary suggests three directions for further work.

1. **Reusable transformations.** How much traversal and capture logic can evaluation, constant folding and code generation share?
2. **Observability.** Can we record choice, failure positions and capture rollback in a common format alongside language-specific stacks and graphs?
3. **A small core.** Can analysis and tracing remain optional modules while preserving single-file use?

## 7. Assessment

MetaFrog combines a JavaScript pattern library, a comparative collection of small languages and a browser environment for observing execution. Its value lies in connecting these three roles.

The most useful measure is **how clearly an abstraction learned in one language transfers to another execution model**. As more semantic machinery becomes shared, the challenge is to preserve the distinctive computation each language illustrates.
