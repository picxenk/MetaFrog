import { match, map } from "./metafrog.mjs"

const byte = map(/25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d/, Number)
const command = map(
  ["COLOR", byte, byte, byte],
  ([, r, g, b]) => ({ op: "color", r, g, b })
)

export function parse(source) {
  return match(command, source.trim().split(/\s+/))
}
