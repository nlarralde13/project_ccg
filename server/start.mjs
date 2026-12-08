import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { isIP } from 'node:net'
import { networkInterfaces } from 'node:os'
import { extname, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { accountName, isAccountEnabled, verifyAccount } from './accounts.mjs'

try {
  process.loadEnvFile(new URL('../playtest.local', import.meta.url))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}

const playtestHost = process.env.GAME_PLAYTEST_HOST || 'playtest.localhost'
const publicHost = process.env.GAME_PUBLIC_HOST?.trim() || ''
const port = Number(process.env.PORT || 5173)
const bindHost = process.env.GAME_BIND_HOST || '0.0.0.0'
const localHosts = Object.values(networkInterfaces()).flat()
  .filter(({ family, address }) => family === 'IPv4' && isPrivate(address))
  .map(({ address }) => address)
localHosts.push('localhost', playtestHost)

const dist = process.env.GAME_DIST_DIR ? pathToFileURL(resolve(process.env.GAME_DIST_DIR) + sep) : new URL('../dist/', import.meta.url)
const [gamePage, loginPage] = await Promise.all([
  readFile(new URL('index.html', dist), 'utf8'),
  readFile(new URL('login.html', import.meta.url), 'utf8'),
])
const assetTypes = new Map([
  ['.js', 'text/javascript; charset=utf-8'], ['.css', 'text/css; charset=utf-8'],
  ['.png', 'image/png'], ['.webp', 'image/webp'], ['.jpg', 'image/jpeg'],
  ['.svg', 'image/svg+xml'], ['.woff2', 'font/woff2'],
])

const sessions = new Map()
const attempts = new Map()
const sessionLifetime = 12 * 60 * 60 * 1000
const attemptWindow = 60 * 1000
let pendingLogins = 0
const cookieName = 'ccg-session'

setInterval(() => {
  const now = Date.now()
  for (const [id, session] of sessions) if (session.expires <= now) sessions.delete(id)
  for (const [ip, attempt] of attempts) if (attempt.expires <= now) attempts.delete(ip)
}, attemptWindow).unref()

function isPrivate(ip) {
  return /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)
}

function connection(request) {
  const { host } = request.headers
  const peer = request.socket.remoteAddress ?? ''
  if (publicHost && host === publicHost) return { origin: `http://${host}`, ip: peer }
  if (host === playtestHost && peer === '127.0.0.1' && request.headers['x-forwarded-proto'] === 'http') {
    const forwarded = request.headers['x-forwarded-for']?.trim() ?? ''
    if (isIP(forwarded) === 4 && isPrivate(forwarded)) return { origin: `http://${host}`, ip: forwarded }
  }
  const directHost = localHosts.some((name) => host === `${name}:${request.socket.localPort}`)
  if (directHost && isPrivate(peer)) return { origin: `http://${host}`, ip: peer }
  return null
}

function sessionCookie(token, maxAge) {
  return `${cookieName}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax`
}

function send(response, status, type, body) {
  response.writeHead(status, { 'Content-Type': type })
  response.end(body)
}

function redirect(response, path) {
  response.writeHead(303, { Location: path })
  response.end()
}

function showLogin(response, status = 200, message = '') {
  const notice = message && `<p role="alert">${message}</p>`
  send(response, status, 'text/html; charset=utf-8', loginPage.replace('<!--login-message-->', notice))
}

function allowLogin(ip) {
  const now = Date.now()
  const attempt = attempts.get(ip)
  if (attempt && attempt.expires > now) return ++attempt.count <= 8
  if (attempts.size >= 4096 && !attempt) return false
  attempts.set(ip, { expires: now + attemptWindow, count: 1 })
  return true
}

async function login(request, response, { ip, origin }) {
  const size = Number(request.headers['content-length'])
  if (!request.headers['content-type']?.startsWith('application/x-www-form-urlencoded') || !(size > 0 && size <= 4096)) {
    return showLogin(response, 400, 'Enter your username and password.')
  }
  if (pendingLogins >= 8 || !allowLogin(ip)) {
    response.setHeader('Retry-After', '60')
    return showLogin(response, 429, 'Too many sign-in attempts. Try again in a minute.')
  }

  let body = ''
  request.setEncoding('utf8')
  for await (const chunk of request) body += chunk
  const fields = new URLSearchParams(body)
  const username = accountName(fields.get('username'))
  const password = fields.get('password') ?? ''

  if (pendingLogins >= 8) return showLogin(response, 429, 'Try signing in again in a moment.')
  pendingLogins++
  try {
    if (password.length > 128 || !await verifyAccount(username, password)) {
      return showLogin(response, 401, 'Username or password is incorrect.')
    }
  } finally {
    pendingLogins--
  }

  if (sessions.size >= 1024) sessions.delete(sessions.keys().next().value)
  const token = randomBytes(32).toString('hex')
  sessions.set(token, { username, origin, expires: Date.now() + sessionLifetime })
  response.setHeader('Set-Cookie', sessionCookie(token, sessionLifetime / 1000))
  redirect(response, '/')
}

async function handleRequest(request, response) {
  response.setHeader('Cache-Control', 'private, no-store')
  response.setHeader('X-Content-Type-Options', 'nosniff')
  response.setHeader('Referrer-Policy', 'same-origin')
  response.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")

  const site = connection(request)
  if (!site) return send(response, 421, 'text/plain', 'Use the local HTTP playtest address.')

  const path = request.url.split('?')[0]
  const token = request.headers.cookie?.split(';').map((field) => field.trim()).find((field) => field.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1)
  const session = sessions.get(token)
  let signedIn = session?.origin === site.origin && session.expires > Date.now()
  if (signedIn && !await isAccountEnabled(session.username)) {
    sessions.delete(token)
    signedIn = false
  }

  if (request.method === 'POST') {
    if (request.headers.origin !== site.origin) return send(response, 403, 'text/plain', 'Request origin rejected.')
    if (path === '/login') return signedIn ? redirect(response, '/') : login(request, response, site)
    if (path === '/logout') {
      if (signedIn) sessions.delete(token)
      response.setHeader('Set-Cookie', sessionCookie('', 0))
      return redirect(response, '/login')
    }
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') return send(response, 405, 'text/plain', 'Method not allowed.')
  if (path === '/login') return signedIn ? redirect(response, '/') : showLogin(response)
  if (!signedIn) return redirect(response, '/login')

  if (path === '/' || path === '/index.html') {
    const page = gamePage.replace('</head>', `<meta name="game-account" content="${session.username}"></head>`)
    return send(response, 200, 'text/html; charset=utf-8', page)
  }
  if (/^\/assets\/[\w.-]+$/.test(path) && assetTypes.has(extname(path))) {
    try {
      const asset = await readFile(new URL(path.slice(1), dist))
      return send(response, 200, assetTypes.get(extname(path)), asset)
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
  }
  send(response, 404, 'text/plain', 'Not found.')
}

const server = createServer({ requestTimeout: 15_000, headersTimeout: 10_000 }, (request, response) => {
  handleRequest(request, response).catch((error) => {
    console.error('Request failed:', error.code ?? error.name)
    if (!response.headersSent) send(response, 500, 'text/plain', 'The server could not complete the request.')
    else response.destroy()
  })
})
server.listen(port, bindHost, () => console.log(`Game portal listening on port ${server.address().port}.`))
