#!/usr/bin/env node
// Build the two release archives and their checksums from one commit.
//
//   node tools/release-kit.mjs [--ref <commit or tag>] [--out <folder>]
//
// The archives hold tracked files of that commit, read from Git, never from the working tree.
// The plugin archive gains one generated file, a short README written from the manifest.
// Entries are sorted, stored without compression and stamped with one fixed date, so the same
// commit gives the same bytes on every machine. Nothing is uploaded and nothing is tagged.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { crc32 } from 'node:zlib'

const root = fileURLToPath(new URL('../', import.meta.url))
const NAME = 'neuroscience-design'

// What a plugin host loads. The browser runner, the tests and the media stay in the repository.
const PLUGIN_PATHS = [
  '.agents/plugins/marketplace.json',
  '.claude-plugin',
  '.cursor-plugin',
  'LICENSE',
  'commands',
  'gemini-extension.json',
  'plugin.json',
  'skills'
]
// Manifests added after 3.0.0. Each is packed when the commit tracks it and left out when it does not,
// so a build of an earlier tag gives the bytes it gave before.
const PLUGIN_PATHS_WHEN_TRACKED = ['.kimi-plugin']
const SKILL_PATH = 'skills/' + NAME

class UsageError extends Error {}

function git(args, options = {}) {
  try {
    return execFileSync('git', args, {cwd: root, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], ...options})
  } catch (error) {
    const detail = (error.stderr || '').toString().trim().split('\n')[0]
    throw new UsageError('Git could not read the repository' + (detail ? ': ' + detail : '.') + ' Run this in a clone.')
  }
}

// Tracked regular files under the given paths, as [path, bytes], sorted by path bytes.
function tracked(commit, paths) {
  const rows = git(['ls-tree', '-r', '-z', commit, '--', ...paths]).toString().split('\0').filter(Boolean)
  const files = rows.map(row => {
    const [info, path] = row.split('\t')
    const [mode, type, id] = info.split(' ')
    if (type !== 'blob' || mode !== '100644') throw new UsageError('Only plain files can be packed, found mode ' + mode + ' at ' + path)
    return [path, id]
  })
  for (const path of paths) {
    if (!files.some(([p]) => p === path || p.startsWith(path + '/'))) throw new UsageError('Nothing tracked at ' + path + ' in ' + commit)
  }
  files.sort(([a], [b]) => Buffer.compare(Buffer.from(a), Buffer.from(b)))
  return files.map(([path, id]) => [path, git(['cat-file', 'blob', id])])
}

// The plugin archive leaves the repository README behind: its links and pictures point at files
// that are not packed. This one names only what is inside, and where the archive came from.
function readme(manifest, commit, files) {
  const count = pattern => files.filter(([path]) => pattern.test(path)).length
  return Buffer.from([
    '# Neuroscience Design ' + manifest.version,
    manifest.description,
    'This archive holds the plugin as text and one logo image, `.claude-plugin/icon.png`: ' + count(/^skills\/[^/]+\/SKILL\.md$/) + ' skill in `skills/' + NAME + '/`, '
      + count(/^commands\/[^/]+\.md$/) + ' commands in `commands/`, the licence and the manifests that plugin hosts read. '
      + 'It has no hooks, no MCP server, no install script and no program to run.',
    'Start with `skills/' + NAME + '/SKILL.md`. Each file in `commands/` asks the skill for one mode, such as audit, compare or test.',
    'Built from commit ' + commit + ' of ' + manifest.repository + '. The same commit always gives the same archive, '
      + 'so the `SHA256SUMS` file published with a release can be checked against a build of your own. '
      + 'The source repository also holds the install guide, the security notes and an optional browser runner. '
      + 'The runner is not part of this archive.',
    'Licence: ' + manifest.license + '. See `LICENSE`.'
  ].join('\n\n') + '\n')
}

// A ZIP writer for stored entries. One fixed timestamp (1980-01-01 00:00), mode 0644, no extra fields.
export function zip(files) {
  const DATE = 0x0021
  const TIME = 0
  const UTF8 = 0x0800
  const parts = []
  const directory = []
  let offset = 0
  for (const [path, bytes] of files) {
    const name = Buffer.from(path)
    const sum = crc32(bytes)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(10, 4)
    local.writeUInt16LE(UTF8, 6)
    local.writeUInt16LE(0, 8)
    local.writeUInt16LE(TIME, 10)
    local.writeUInt16LE(DATE, 12)
    local.writeUInt32LE(sum, 14)
    local.writeUInt32LE(bytes.length, 18)
    local.writeUInt32LE(bytes.length, 22)
    local.writeUInt16LE(name.length, 26)
    local.writeUInt16LE(0, 28)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE((3 << 8) | 10, 4)
    central.writeUInt16LE(10, 6)
    central.writeUInt16LE(UTF8, 8)
    central.writeUInt16LE(0, 10)
    central.writeUInt16LE(TIME, 12)
    central.writeUInt16LE(DATE, 14)
    central.writeUInt32LE(sum, 16)
    central.writeUInt32LE(bytes.length, 20)
    central.writeUInt32LE(bytes.length, 24)
    central.writeUInt16LE(name.length, 28)
    central.writeUInt32LE((0o100644 << 16) >>> 0, 38)
    central.writeUInt32LE(offset, 42)
    parts.push(local, name, bytes)
    directory.push(central, name)
    offset += local.length + name.length + bytes.length
  }
  const size = directory.reduce((total, part) => total + part.length, 0)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(files.length, 8)
  end.writeUInt16LE(files.length, 10)
  end.writeUInt32LE(size, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...parts, ...directory, end])
}

export function build({ref = 'HEAD', out = join(root, 'artifacts', 'release')} = {}) {
  git(['rev-parse', '--git-dir'])
  let commit
  try {
    commit = execFileSync('git', ['rev-parse', '--verify', '--quiet', ref + '^{commit}'], {cwd: root, stdio: ['ignore', 'pipe', 'ignore']}).toString().trim()
  } catch {
    throw new UsageError('No commit named ' + ref + ' in this repository.')
  }
  const manifest = JSON.parse(git(['cat-file', 'blob', commit + ':.claude-plugin/plugin.json']))
  if (manifest.name !== NAME || !/^\d+\.\d+\.\d+$/.test(manifest.version)) throw new UsageError('Unexpected plugin name or version in ' + commit)
  const version = manifest.version

  const later = PLUGIN_PATHS_WHEN_TRACKED.filter(path => git(['ls-tree', '-r', '--name-only', commit, '--', path]).length > 0)
  const plugin = tracked(commit, [...PLUGIN_PATHS, ...later])
  if (plugin.some(([path]) => path === 'README.md')) throw new UsageError('README.md is generated for the plugin archive and must not be packed twice')
  plugin.push(['README.md', readme(manifest, commit, plugin)])
  plugin.sort(([a], [b]) => Buffer.compare(Buffer.from(a), Buffer.from(b)))
  // The skill archive has the skill folder at its top level, which is what a skill upload expects.
  const skill = tracked(commit, [SKILL_PATH]).map(([path, bytes]) => [path.slice('skills/'.length), bytes])
  if (skill.filter(([path]) => path.toLowerCase().endsWith('skill.md')).length !== 1) throw new UsageError('Expected exactly one SKILL.md in the skill folder')
  if (!plugin.some(([path]) => path === 'plugin.json')) throw new UsageError('Expected plugin.json at the top of the plugin archive')

  const archives = [
    [NAME + '-plugin-' + version + '.zip', zip(plugin), plugin.length],
    [NAME + '-skill-' + version + '.zip', zip(skill), skill.length]
  ]
  mkdirSync(out, {recursive: true})
  const sums = []
  for (const [name, bytes] of archives) {
    writeFileSync(join(out, name), bytes)
    sums.push(createHash('sha256').update(bytes).digest('hex') + '  ' + name)
  }
  writeFileSync(join(out, 'SHA256SUMS'), sums.join('\n') + '\n')
  return {commit, version, out, sums, archives: archives.map(([name, bytes, count]) => ({name, bytes: bytes.length, files: count}))}
}

function main(args) {
  const options = {}
  for (let i = 0; i < args.length; i++) {
    if ((args[i] === '--ref' || args[i] === '--out') && args[i + 1]) options[args[i].slice(2)] = args[++i]
    else if (args[i] === '--help') return console.log('Usage: node tools/release-kit.mjs [--ref <commit or tag>] [--out <folder>]')
    else throw new UsageError('Usage: node tools/release-kit.mjs [--ref <commit or tag>] [--out <folder>]')
  }
  if (options.out) options.out = resolve(options.out)
  const result = build(options)
  console.log('Release kit for ' + NAME + ' ' + result.version + ', commit ' + result.commit)
  for (const archive of result.archives) console.log('  ' + archive.name + '  ' + archive.files + ' files, ' + archive.bytes + ' bytes')
  console.log('SHA256SUMS')
  for (const line of result.sums) console.log('  ' + line)
  console.log(result.out)
}

let direct = false
try {
  direct = realpathSync(process.argv[1] ?? '') === fileURLToPath(import.meta.url)
} catch {}
if (direct) {
  try {
    main(process.argv.slice(2))
  } catch (error) {
    if (!(error instanceof UsageError)) throw error
    console.error(error.message)
    process.exitCode = 2
  }
}
