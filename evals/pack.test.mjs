import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { lstat, mkdtemp, readFile, readdir, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { crc32, inflateRawSync } from 'node:zlib'

const root = new URL('../', import.meta.url)
const skill = new URL('skills/neuroscience-design/', root)
const json = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'))

// What an install of the skill puts on someone's machine: text, and nothing else.
const TEXT_EXTENSIONS = ['.json', '.md', '.yaml']
const TEXT_NAMES = ['LICENSE']

// Every host the skill links to. A new host is a reviewed decision: add it here in the same change.
// All of them are citations. The skill tells the agent not to fetch them.
const LINK_HOSTS = [
  'aisel.aisnet.org',
  'ar5iv.labs.arxiv.org',
  'arxiv.org',
  'design-system.service.gov.uk',
  'developer.apple.com',
  'doi.org',
  'eur-lex.europa.eu',
  'gdpr-info.eu',
  'jlelliotton.blogspot.com',
  'link.springer.com',
  'pages.nist.gov',
  'perso.telecom-paristech.fr',
  'pmc.ncbi.nlm.nih.gov',
  'pubmed.ncbi.nlm.nih.gov',
  'pubsonline.informs.org',
  'selfdeterminationtheory.org',
  'standards.iteh.ai',
  'static.googleusercontent.com',
  'www.chabris.com',
  'www.edpb.europa.eu',
  'www.frontiersin.org',
  'www.ftc.gov',
  'www.interruptions.net',
  'www.iso.org',
  'www.microsoft.com',
  'www.nngroup.com',
  'www.sciencedirect.com',
  'www.w3.org',
  'www.youtube.com'
]

async function skillFiles() {
  const entries = await readdir(skill, {recursive: true, withFileTypes: true})
  return entries.filter(e => !e.isDirectory()).map(e => join(e.parentPath, e.name))
}

test('the skill folder holds text files only', async () => {
  const files = await skillFiles()
  assert.ok(files.length > 0)
  for (const file of files) {
    const name = file.split(/[\\/]/).pop()
    const dot = name.lastIndexOf('.')
    const allowed = dot > 0 ? TEXT_EXTENSIONS.includes(name.slice(dot)) : TEXT_NAMES.includes(name)
    assert.ok(allowed, 'Not on the text allowlist: ' + file)
    const info = await lstat(file)
    assert.ok(info.isFile(), 'Not a regular file: ' + file)
    // Windows has no executable bit to check.
    if (process.platform !== 'win32') assert.equal(info.mode & 0o111, 0, 'Executable: ' + file)
    const bytes = await readFile(file)
    assert.ok(!bytes.includes(0), 'Contains a NUL byte: ' + file)
    assert.doesNotThrow(() => new TextDecoder('utf-8', {fatal: true}).decode(bytes), 'Not UTF-8: ' + file)
  }
})

test('every link in the skill folder goes to a host on the allowlist', async () => {
  const seen = new Set()
  for (const file of await skillFiles()) {
    const text = await readFile(file, 'utf8')
    for (const [address, scheme] of text.matchAll(/\b([a-z][a-z0-9+.-]*):\/\/[^\s)\]>"`]+/gi)) {
      assert.match(scheme, /^https?$/i, file + ' uses ' + scheme)
      const host = new URL(address).host
      assert.ok(LINK_HOSTS.includes(host), file + ' links to ' + host + ', which is not on the allowlist')
      seen.add(host)
    }
  }
  // The list stays a description of the folder, not a wish list.
  assert.deepEqual([...seen].sort(), [...LINK_HOSTS].sort())
})

test('the Gemini, Grok Build and Kimi manifests match the plugin manifest', async () => {
  const [claude, gemini, cursor, kimi] = await Promise.all(
    ['.claude-plugin/plugin.json', 'gemini-extension.json', '.cursor-plugin/plugin.json', '.kimi-plugin/plugin.json'].map(json))
  for (const manifest of [gemini, cursor, kimi]) {
    assert.equal(manifest.name, claude.name)
    assert.equal(manifest.version, claude.version)
    assert.equal(manifest.description, claude.description)
  }

  // Keys from the Gemini CLI extension reference. No server, no tool rule, no context file.
  const geminiKeys = ['name', 'version', 'description', 'mcpServers', 'contextFileName', 'excludeTools', 'migratedTo', 'plan', 'settings', 'themes']
  for (const key of Object.keys(gemini)) assert.ok(geminiKeys.includes(key), 'Unknown key in gemini-extension.json: ' + key)
  assert.deepEqual(Object.keys(gemini), ['name', 'version', 'description'])
  assert.match(gemini.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)

  // Fields from the Grok Build plugin reference.
  const cursorKeys = ['name', 'description', 'version', 'author', 'homepage', 'repository', 'license', 'keywords', 'logo']
  for (const key of Object.keys(cursor)) assert.ok(cursorKeys.includes(key), 'Unknown key in .cursor-plugin/plugin.json: ' + key)
  // Default discovery finds skills/ and commands/. A path key would replace it.
  for (const key of ['skills', 'commands', 'agents', 'rules', 'hooks', 'mcpServers']) assert.ok(!(key in cursor), key)
  assert.equal(cursor.author.name, claude.author.name)
  assert.equal(cursor.homepage, claude.homepage)
  assert.equal(cursor.repository, claude.repository)
  assert.equal(cursor.license, claude.license)
  assert.deepEqual(cursor.keywords, claude.keywords)
  assert.ok(!/^[a-z]+:|^\/|\.\./i.test(cursor.logo), 'The logo is a relative path inside the repository')
  assert.ok((await stat(new URL(cursor.logo, root))).isFile())
  assert.equal(new URL(cursor.logo, root).href, new URL(claude.icon, root).href)

  // Kimi Code CLI: the skill and nothing else. The command files use a variable that it does not replace.
  const kimiKeys = ['name', 'version', 'description', 'author', 'homepage', 'license', 'keywords', 'skills', 'interface']
  for (const key of Object.keys(kimi)) assert.ok(kimiKeys.includes(key), 'Unknown key in .kimi-plugin/plugin.json: ' + key)
  assert.equal(kimi.skills, './skills/')
  for (const key of ['commands', 'hooks', 'mcpServers', 'agents']) assert.ok(!(key in kimi), key)
  assert.equal(kimi.author.name, claude.author.name)
  assert.equal(kimi.homepage, claude.homepage)
  assert.equal(kimi.license, claude.license)
  assert.deepEqual(kimi.keywords, claude.keywords)
})

// A small reader, written apart from the writer in tools/release-kit.mjs.
function unzip(bytes) {
  const end = bytes.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))
  assert.ok(end >= 0, 'No end record')
  const count = bytes.readUInt16LE(end + 10)
  let at = bytes.readUInt32LE(end + 16)
  const files = new Map()
  for (let i = 0; i < count; i++) {
    assert.equal(bytes.readUInt32LE(at), 0x02014b50)
    const method = bytes.readUInt16LE(at + 10)
    const sum = bytes.readUInt32LE(at + 16)
    const packed = bytes.readUInt32LE(at + 20)
    const size = bytes.readUInt32LE(at + 24)
    const nameLength = bytes.readUInt16LE(at + 28)
    const skip = bytes.readUInt16LE(at + 30) + bytes.readUInt16LE(at + 32)
    const local = bytes.readUInt32LE(at + 42)
    const name = bytes.toString('utf8', at + 46, at + 46 + nameLength)
    assert.equal(bytes.readUInt32LE(local), 0x04034b50)
    const start = local + 30 + bytes.readUInt16LE(local + 26) + bytes.readUInt16LE(local + 28)
    const raw = bytes.subarray(start, start + packed)
    const data = method === 0 ? raw : inflateRawSync(raw)
    assert.equal(data.length, size, name)
    assert.equal(crc32(data), sum, name)
    assert.ok(!files.has(name), 'Listed twice: ' + name)
    files.set(name, data)
    at += 46 + nameLength + skip
  }
  return files
}

test('the release kit is deterministic and packs one skill', async t => {
  const kit = fileURLToPath(new URL('tools/release-kit.mjs', root))
  const dir = await mkdtemp(join(tmpdir(), 'release-kit-'))
  t.after(() => rm(dir, {recursive: true, force: true}))
  const git = (...args) => execFileSync('git', args, {cwd: fileURLToPath(root), maxBuffer: 1 << 28})
  const version = JSON.parse(git('show', 'HEAD:.claude-plugin/plugin.json')).version
  const names = ['neuroscience-design-plugin-' + version + '.zip', 'neuroscience-design-skill-' + version + '.zip']

  const runs = []
  for (const out of [join(dir, 'a'), join(dir, 'b')]) {
    execFileSync(process.execPath, [kit, '--out', out], {cwd: dir, stdio: 'pipe'})
    assert.deepEqual((await readdir(out)).sort(), ['SHA256SUMS', ...names])
    runs.push({out, sums: await readFile(join(out, 'SHA256SUMS'), 'utf8')})
  }
  assert.equal(runs[0].sums, runs[1].sums)

  // The checksum file is in the format `sha256sum -c` reads, and it is true.
  const lines = runs[0].sums.trimEnd().split('\n')
  assert.equal(lines.length, 2)
  const archives = {}
  for (const [i, name] of names.entries()) {
    const bytes = await readFile(join(runs[0].out, name))
    assert.equal(lines[i], createHash('sha256').update(bytes).digest('hex') + '  ' + name)
    assert.ok(bytes.equals(await readFile(join(runs[1].out, name))), name + ' differs between two runs')
    archives[name] = unzip(bytes)
  }

  // Tracked files of the commit, byte for byte. Nothing from the working tree, nothing extra.
  const tracked = prefix => git('ls-tree', '-r', '--name-only', '-z', 'HEAD', '--', prefix).toString().split('\0').filter(Boolean)
  const blob = path => git('cat-file', 'blob', 'HEAD:' + path)

  const skillZip = archives[names[1]]
  const skillPaths = tracked('skills/neuroscience-design')
  assert.deepEqual([...skillZip.keys()], skillPaths.map(p => p.replace(/^skills\//, '')).sort())
  assert.deepEqual([...skillZip.keys()].filter(n => n.toLowerCase().endsWith('skill.md')), ['neuroscience-design/SKILL.md'])
  for (const path of skillPaths) assert.ok(skillZip.get(path.replace(/^skills\//, '')).equals(blob(path)), path)

  const pluginZip = archives[names[0]]
  const expected = ['.agents/plugins/marketplace.json', '.claude-plugin', '.cursor-plugin', '.kimi-plugin', 'LICENSE', 'commands', 'gemini-extension.json', 'plugin.json', 'skills']
    .flatMap(tracked).sort()
  // The Kimi manifest is packed from the release after 3.0.0 on.
  assert.ok(expected.includes('.kimi-plugin/plugin.json'))
  // One generated file: a short README, so the archive says what it is without the repository around it.
  assert.deepEqual([...pluginZip.keys()], [...expected, 'README.md'].sort())
  const readme = pluginZip.get('README.md').toString('utf8')
  assert.ok(readme.startsWith('# Neuroscience Design ' + version + '\n'))
  assert.ok(readme.includes(git('rev-parse', 'HEAD').toString().trim()))
  assert.ok(readme.includes('https://github.com/pawelmamcarz/neuroscience-design'))
  assert.ok(readme.includes('9 commands'))
  assert.ok(readme.split(/\s+/).length >= 40)
  // It names files inside the archive only, and links nowhere by relative path.
  assert.doesNotMatch(readme, /\]\((?!https:\/\/)/)
  for (const [, path] of readme.matchAll(/`([^`\s]+\/[^`\s]*|[A-Z]+(?:\.md)?)`/g)) {
    assert.ok(path === 'SHA256SUMS' || [...pluginZip.keys()].some(name => name === path || name.startsWith(path)), 'README names ' + path)
  }
  // "As text" is no wider than the files: what is not text is one image, and the README names it.
  const other = [...pluginZip.keys()].filter(n => !/\.(?:md|json|ya?ml)$|(?:^|\/)LICENSE$/.test(n))
  assert.deepEqual(other, ['.claude-plugin/icon.png'])
  assert.ok(readme.includes('as text and one logo image, `' + other[0] + '`'), 'README does not name ' + other[0])
  assert.deepEqual([...pluginZip.keys()].filter(n => n.toLowerCase().endsWith('skill.md')), ['skills/neuroscience-design/SKILL.md'])
  assert.equal([...pluginZip.keys()].filter(n => /^commands\/[a-z]+\.md$/.test(n)).length, 9)
  // The manifest sits at the top of the archive, and the runner and its dependencies stay out.
  assert.ok(pluginZip.has('plugin.json'))
  assert.ok(![...pluginZip.keys()].some(n => /^(?:scripts|evals|docs|tools|node_modules|gallery)\/|^package(?:-lock)?\.json$/.test(n)))
  for (const path of expected) assert.ok(pluginZip.get(path).equals(blob(path)), path)
  assert.equal(JSON.parse(pluginZip.get('plugin.json')).version, version)
})

test('the release kit still builds the files of 3.0.0 byte for byte', async t => {
  const git = (...args) => execFileSync('git', args, {cwd: fileURLToPath(root), stdio: ['ignore', 'pipe', 'ignore']}).toString().trim()
  // A shallow clone without tags cannot run this. The tag must be the published one.
  let commit = ''
  try { commit = git('rev-parse', '--verify', '--quiet', 'v3.0.0^{commit}') } catch {}
  if (commit !== 'fdb97b09234c5a69aba29819a2a9b2f48feb834f') return t.skip('no tag v3.0.0 in this clone')
  const dir = await mkdtemp(join(tmpdir(), 'release-kit-'))
  t.after(() => rm(dir, {recursive: true, force: true}))
  execFileSync(process.execPath, [fileURLToPath(new URL('tools/release-kit.mjs', root)), '--ref', 'v3.0.0', '--out', dir], {stdio: 'pipe'})
  // The tag has no .kimi-plugin folder, and the kit leaves it out there.
  assert.equal(await readFile(join(dir, 'SHA256SUMS'), 'utf8'),
    '5fa968fddcbc8a7260156b1c134e0d3511f0fac24cfb3f65fe7de0f70d5d9a2c  neuroscience-design-plugin-3.0.0.zip\n'
    + '3bf34fc7143339541e903a97476b4b9370ccf829da12a93c8d1f4ee687b84409  neuroscience-design-skill-3.0.0.zip\n')
})

test('the release kit refuses arguments it does not know', () => {
  const kit = fileURLToPath(new URL('tools/release-kit.mjs', root))
  assert.throws(() => execFileSync(process.execPath, [kit, '--publish'], {stdio: 'pipe'}), error => error.status === 2)
})

test('SECURITY.md describes the skill folder and quotes the skill as they are', async () => {
  const security = await readFile(new URL('SECURITY.md', root), 'utf8')
  const files = await skillFiles()
  const count = ext => files.filter(file => file.endsWith(ext)).length
  const stated = security.match(/holds (\d+) files: (\d+) Markdown files, (\d+) JSON files, (\d+) YAML file and a licence/)
  assert.ok(stated, 'SECURITY.md no longer states what the skill folder holds')
  assert.deepEqual(stated.slice(1).map(Number), [files.length, count('.md'), count('.json'), count('.yaml')])
  assert.match(security, new RegExp('The list has ' + LINK_HOSTS.length + ' hosts today'))
  // Every sentence quoted from the skill under that heading is in SKILL.md word for word.
  const section = security.split('## What the skill tells an agent to do')[1].split('\n## ')[0]
  const quotes = [...section.matchAll(/"([^"]+)"/g)].map(match => match[1])
  assert.ok(quotes.length >= 4)
  const text = await readFile(new URL('SKILL.md', skill), 'utf8')
  for (const quote of quotes) assert.ok(text.includes(quote), 'Not in SKILL.md: ' + quote)
})

test('the release documents link only to files and headings that exist', async () => {
  const anchors = text => [...text.matchAll(/^#+\s+(.+)$/gm)]
    .map(([, heading]) => heading.trim().toLowerCase().replace(/[^\w\- ]/g, '').replaceAll(' ', '-'))
  for (const file of ['CHANGELOG.md', 'CONTRIBUTING.md', 'SECURITY.md', 'docs/install.md', 'docs/submissions.md']) {
    const source = new URL(file, root)
    const text = await readFile(source, 'utf8')
    for (const [, link] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^https:\/\//.test(link)) continue
      const [path, anchor] = link.split('#')
      const target = path ? new URL(path, source) : source
      assert.ok(target.href.startsWith(root.href), file + ' links outside the repository to ' + link)
      const entry = await stat(target).catch(() => null)
      assert.ok(entry && (path.endsWith('/') ? entry.isDirectory() : entry.isFile()), file + ' links to ' + link)
      if (anchor) assert.ok(anchors(await readFile(target, 'utf8')).includes(anchor), file + ' links to a missing heading: ' + link)
    }
  }
})
