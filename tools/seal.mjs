// Шифрует private/content.json ответом на вопрос со входа → public/data.json
// Запуск: node tools/seal.mjs   (private/ в git не попадает)
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { webcrypto as wc } from 'node:crypto'
const root = new URL('..', import.meta.url)
const content = JSON.parse(readFileSync(new URL('private/content.json', root), 'utf8'))
if (content.reasons.length !== 100) throw new Error('причин должно быть 100, сейчас ' + content.reasons.length)
content.song.file = existsSync(new URL('public/song.mp3', root))
const answer = readFileSync(new URL('private/answer.txt', root), 'utf8').trim()
const salt = wc.getRandomValues(new Uint8Array(16)), iv = wc.getRandomValues(new Uint8Array(12))
const base = await wc.subtle.importKey('raw', new TextEncoder().encode(answer), 'PBKDF2', false, ['deriveKey'])
const key = await wc.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt'])
const data = await wc.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(content)))
const b = (x) => Buffer.from(x).toString('base64')
writeFileSync(new URL('public/data.json', root), JSON.stringify({ s: b(salt), i: b(iv), d: b(data) }))
console.log('зашифровано, причин:', content.reasons.length, 'песня:', content.song.file)
