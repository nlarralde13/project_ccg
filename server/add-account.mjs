import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { accountName, createAccount } from './accounts.mjs'

const username = accountName(process.argv[2])
if (!username) {
  console.error('Usage: npm run account:add -- username (3–32 letters, numbers, periods, underscores or hyphens)')
  process.exit(1)
}

const silent = new Writable({ write(_chunk, _encoding, done) { done() } })
const input = createInterface({ input: process.stdin, output: silent, terminal: process.stdin.isTTY, historySize: 0 })
input.on('SIGINT', () => process.exit(130))

try {
  process.stdout.write('Password: ')
  const password = await input.question('')
  process.stdout.write('\n')
  if (password.length < 8 || password.length > 128) throw new Error('Use 8–128 characters for the password.')
  if (process.stdin.isTTY) {
    process.stdout.write('Confirm password: ')
    const confirmation = await input.question('')
    process.stdout.write('\n')
    if (password !== confirmation) throw new Error('The passwords did not match.')
  }
  await createAccount(username, password)
  console.log(`Created account: ${username}`)
} catch (error) {
  console.error(error.code === 'EEXIST' ? `Account already exists: ${username}` : error.message)
  process.exitCode = 1
} finally {
  input.close()
}
