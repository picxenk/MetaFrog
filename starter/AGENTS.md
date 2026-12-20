# Build a small language

Read `API.md`. Treat `metafrog.mjs` as a library, not application code.
`COLOR` is a working example. Replace it to fit the requested domain.

1. **Language — `language.mjs`**. Write two example programs and one invalid
   input first. Decide what data they represent. Parse with MetaFrog and
   return inspectable data. Keep rendering and side effects out of parsing.
2. **Engine — `engine.mjs`**. Implement the domain operations and state in
   plain JavaScript. Test them directly, without source text or a parser.
3. **Integration — `main.mjs`**. Connect parsed data to engine operations.
   Show errors instead of executing invalid input. Keep `index.html` small.

Check that an example produces the same result as a direct engine call.
Keep the project runnable without a build step. Update the README examples.
