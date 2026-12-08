import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { appendFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'

const deriveKey = promisify(scrypt)
const accountsDirectory = process.env.GAME_ACCOUNTS_DIR || new URL('../accounts.local/', import.meta.url)
const userListHeader = '# Playtest users. One active username per line.\n' +
  '# Add a # at the start of a line to disable that account. Remove the # to re-enable it.\n' +
  '# Create accounts and set their passwords with: npm run account:add -- username\n\n'
const dummySalt = Buffer.alloc(16)
const dummyHash = Buffer.alloc(64)

export function accountName(value) {
  const username = value?.trim().toLowerCase()
  return /^[a-z0-9][a-z0-9_.-]{2,31}$/.test(username ?? '') ? username : null
}

function localPath(filename) {
  return accountsDirectory instanceof URL
    ? new URL(filename, accountsDirectory)
    : join(accountsDirectory, filename)
}

const userList = localPath('users.txt')

export async function initializeUserList({ migrate = false } = {}) {
  await mkdir(accountsDirectory, { recursive: true, mode: 0o700 })
  const names = migrate ? (await readdir(accountsDirectory))
    .map((filename) => /^user-([a-z0-9][a-z0-9_.-]{2,31})\.json$/.exec(filename)?.[1])
    .filter(Boolean) : []

  try {
    await writeFile(userList, userListHeader + names.map((name) => `${name}\n`).join(''), { flag: 'wx', mode: 0o600 })
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
  }
}

export async function isAccountEnabled(username) {
  if (!username) return false
  let list
  try {
    list = await readFile(userList, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return false
    throw error
  }
  return list.split(/\r?\n/).some((line) => accountName(line.split('#', 1)[0]) === username)
}

export async function createAccount(username, password) {
  const salt = randomBytes(16)
  const hash = await deriveKey(password, salt, 64)
  await initializeUserList()
  await writeFile(localPath(`user-${username}.json`), JSON.stringify({ salt: salt.toString('hex'), hash: hash.toString('hex') }), {
    flag: 'wx', mode: 0o600,
  })
  // The list may have been edited without a trailing newline.
  await appendFile(userList, `\n${username}\n`)
}

export async function verifyAccount(username, password) {
  let record
  if (username && await isAccountEnabled(username)) {
    try {
      record = JSON.parse(await readFile(localPath(`user-${username}.json`), 'utf8'))
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
  }

  const salt = record ? Buffer.from(record.salt, 'hex') : dummySalt
  const expected = record ? Buffer.from(record.hash, 'hex') : dummyHash
  const actual = await deriveKey(password, salt, expected.length)
  return timingSafeEqual(actual, expected) && !!record
}
