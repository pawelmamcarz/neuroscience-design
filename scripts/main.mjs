import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// True when the module at this URL is the program node was started with.
// npm starts a bin through a symlink in node_modules/.bin, so both paths are resolved before they are compared.
// A plain comparison of the two strings is false there, and the script would end without doing anything.
export function isMain(url) {
  if (!process.argv[1]) return false
  try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(url)) } catch { return false }
}
