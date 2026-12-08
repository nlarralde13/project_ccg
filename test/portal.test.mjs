import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { mkdtemp, readFile, rm, rmdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import test from 'node:test'

test('the built portal gates the game and enforces changes to tester access', { timeout: 15_000 }, async (context) => {
  const accounts = await mkdtemp(join('.qa', 'portal-accounts-'))
  const env = { ...process.env, PORT: '0', GAME_BIND_HOST: '127.0.0.1', GAME_ACCOUNTS_DIR: accounts, GAME_DIST_DIR: '.qa/dist' }
  const username = 'qa-tester'
  const password = randomBytes(24).toString('hex')
  const account = spawn(process.execPath, ['server/add-account.mjs', username], { env, stdio: ['pipe', 'ignore', 'inherit'] })
  account.stdin.end(`${password}\n`)

  let portal
  context.after(async () => {
    if (portal && portal.exitCode === null && portal.signalCode === null) {
      const stopped = once(portal, 'exit')
      portal.kill()
      await stopped
    }
    for (const name of ['users.txt', `user-${username}.json`]) await rm(join(accounts, name), { force: true })
    await rmdir(accounts)
  })
  assert.equal((await once(account, 'exit'))[0], 0)
  portal = spawn(process.execPath, ['server/start.mjs'], { env, stdio: ['ignore', 'pipe', 'inherit'] })
  const origin = await new Promise((resolve, reject) => {
    portal.once('error', reject)
    portal.once('exit', (code) => reject(new Error(`Portal exited during startup (${code})`)))
    let output = ''
    portal.stdout.setEncoding('utf8')
    portal.stdout.on('data', (chunk) => {
      output += chunk
      const listening = /listening on port (\d+)\./.exec(output)
      if (listening) resolve(`http://127.0.0.1:${listening[1]}`)
    })
  })

  const request = (path, options) => fetch(`${origin}${path}`, { redirect: 'manual', ...options })
  const game = await readFile('.qa/dist/index.html', 'utf8')
  const asset = /src="(\/assets\/[^"]+)"/.exec(game)[1]
  assert.equal((await request('/')).headers.get('location'), '/login')
  assert.equal((await request(asset)).headers.get('location'), '/login')
  assert.match(await (await request('/login')).text(), /Sign in to playtest/)

  const login = (secret) => request('/login', {
    method: 'POST', headers: { Origin: origin }, body: new URLSearchParams({ username, password: secret }),
  })
  assert.equal((await login('incorrect')).status, 401)
  const signedIn = await login(password)
  assert.equal(signedIn.status, 303)
  const cookie = signedIn.headers.get('set-cookie').split(';', 1)[0]
  const headers = { Cookie: cookie }
  assert.match(await (await request('/', { headers })).text(), /name="game-account" content="qa-tester"/)
  assert.equal((await request(asset, { headers })).status, 200)

  await writeFile(join(accounts, 'users.txt'), `# ${username}\n`)
  assert.equal((await request(asset, { headers })).headers.get('location'), '/login')
  assert.equal((await login(password)).status, 401)
})
