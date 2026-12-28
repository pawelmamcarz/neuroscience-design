// The fixture ships with the runner in scripts/. This file keeps the earlier import path and command working.
import { listen } from '../scripts/fixture.mjs'
import { isMain } from '../scripts/main.mjs'

export * from '../scripts/fixture.mjs'
if (isMain(import.meta.url)) listen()
