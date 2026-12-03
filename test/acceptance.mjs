import assert from 'node:assert/strict'
import { setTimeout } from 'node:timers/promises'

const origin = process.env.MDT_URL || 'http://localhost:8081'
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date())
const period = process.env.MDT_TEST_PERIOD || today.slice(0, 4) + '-01'
const base = '/api/v1'
const path = base + '/operations'
let token

async function request(route, { body, status = 200, auth = true } = {}) {
  const headers = body ? { 'Content-Type': 'application/json' } : {}
  if (auth && token) headers.Authorization = 'Bearer ' + token
  const response = await fetch(origin + route, { method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body) })
  const data = response.headers.get('content-type')?.includes('application/json') ? await response.json() : await response.text()
  assert.equal(response.status, status, route + ' ' + JSON.stringify(response.status === status ? '' : data))
  return data
}

assert.equal((await request('/health')).status, 'ok')
const login = await request(base + '/signin', {
  body: { email: process.env.PANEL_EMAIL || 'pruebas@example.test', password: process.env.PANEL_PASSWORD || 'pruebas-locales' },
})
token = login.data.token
await request(path + '/warehouse', { status: 401, auth: false })
const first = await request(path + '/warehouse')
assert.equal(first.sensor, 'TH-01')
assert.ok(first.online)
await setTimeout(11_000)
const second = await request(path + '/warehouse')
assert.notEqual(first.current.measuredAt, second.current.measuredAt)
assert.ok(second.readings.length > 1)
console.log('OK · lectura nueva de TH-01 y acceso autenticado')

for (const date of [today.slice(0, 4) + '-01-01', today]) {
  const history = await request(base + `/sale-histories?date=${date}&limit=10&page=1`)
  assert.ok(history.data.length > 0, date)
}
console.log('OK · historial desde el 1 de enero hasta hoy')

const empty = path + '/closing/2000-01/drafts'
await request(empty, { body: {}, status: 422 })
await request(path + '/closing/2030-99', { status: 400 })
const closing = `${path}/closing/${period}`
await request(closing + '/csv', { status: 409 })
const draft = await request(closing + '/drafts', { body: {}, status: 201 })
assert.equal(draft.balanceCents, draft.salesCents - draft.expensesCents)
assert.ok(draft.tickets > 0)
await request(`${closing}/drafts/${draft.id}/review`, { body: { action: 'rejected', observation: ' ' }, status: 400 })
await request(`${closing}/drafts/${draft.id}/review`, {
  body: { action: 'rejected', observation: 'Se requiere otra revisión' }, status: 204,
})
await request(closing + '/csv', { status: 409 })
const candidates = await Promise.all([1, 2].map(() => request(closing + '/drafts', { body: {}, status: 201 })))
const results = await Promise.all(candidates.map(candidate => fetch(origin + `${closing}/drafts/${candidate.id}/review`, {
  method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
  body: JSON.stringify({ action: 'approved', observation: 'Conciliación de aceptación' }),
})))
assert.deepEqual(results.map(response => response.status).sort(), [204, 409])
const csv = await request(closing + '/csv')
assert.ok(csv.includes('Conciliación de aceptación') && csv.includes(period))
const state = await request(closing)
assert.equal(state.versions.filter(row => row.status === 'approved').length, 1)
assert.equal(state.versions.filter(row => row.status === 'rejected').length, 1)
await request(closing + '/drafts', { body: {}, status: 409 })
console.log('OK · validación, rechazo, aprobación concurrente y CSV')

const answer = await request(base + '/chat', { body: { message: '¿Cuánto vendí hoy?' } })
assert.ok(answer.data.answer.includes('S/'))
if (process.env.EXPECT_DEEPSEEK === '1') assert.equal(answer.data.source, 'DeepSeek')
console.log('OK · Dulce IA con cifras del panel (' + answer.data.source + ')')

assert.match(await request('/ronda/'), /Turno de sala/)
assert.match(await request('/ronda/guiada.html'), /Recorrido guiado/)
const one = await request('/training-room/join', { body: { name: 'Ada', avatar: 'Mujer' } })
const two = await request('/training-room/join', { body: { name: 'Luis', avatar: 'Hombre' } })
await request('/training-room/service', { body: { token: one.token, called: true } })
const room = await request('/training-room/sync', { body: { token: two.token, x: 1, y: 1.62, z: 2, yaw: 0, progress: 1 } })
assert.ok(room.service.called)
assert.equal(room.players.length, 2)
await Promise.all([one, two].map(player => request('/training-room/leave', { body: { token: player.token } })))
console.log('OK · recorrido y sala compartida con dos participantes')
