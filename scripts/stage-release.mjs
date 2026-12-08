import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { mkdir, mkdtemp, rmdir, unlink, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const root = fileURLToPath(new URL('../', import.meta.url))
const qaDir = join(root, '.qa')
const releases = join(root, 'releases')
const git = (args) => run('git', args, { cwd: root })
const source = (await git(['rev-parse', 'HEAD'])).stdout.trim()
const dirty = Boolean((await git(['status', '--porcelain'])).stdout.trim())
const created = new Date().toISOString()
const id = `${created.replace(/[-:.]/g, '')}-${source.slice(0, 8)}${dirty ? '-local' : ''}`
const archive = join(releases, `unsportsmanlike-conduct-${id}.tar.gz`)
const files = ['package.json', 'Caddyfile', 'STAGING.md', 'server/start.mjs', 'server/accounts.mjs', 'server/add-account.mjs', 'server/login.html']

await mkdir(releases, { recursive: true })
const scratch = await mkdtemp(join(qaDir, 'manifest-'))
const manifest = join(scratch, 'release.json')
try {
  await writeFile(manifest, JSON.stringify({ id, source, dirty, created }, null, 2) + '\n')
  await run('tar', ['-czf', archive, '-C', qaDir, 'dist', '-C', root, ...files, '-C', scratch, 'release.json'])
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(archive)) hash.update(chunk)
  await writeFile(`${archive}.sha256`, `${hash.digest('hex')}  ${basename(archive)}\n`)
  console.log(`Staging package: ${archive}`)
  console.log(`SHA-256: ${archive}.sha256`)
} finally {
  await unlink(manifest)
  await rmdir(scratch)
}
