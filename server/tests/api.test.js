// Tests that run WITHOUT a database: validation, auth guards, headers, sanitising, CSV, model validation.
process.env.MONGODB_URI = 'mongodb://127.0.0.1:1/unused';
process.env.JWT_SECRET = 'x'.repeat(40);
process.env.CLIENT_URL = 'http://localhost:5173';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

const { createApp } = await import('../app.js');
const { Booking } = await import('../models/Booking.js');
const { toCsv } = await import('../utils/csv.js');
const { generateBookingId } = await import('../utils/bookingId.js');

const server = http.createServer(createApp());
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;
const call = (path, opts = {}) => fetch(base + path, { ...opts, headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) } });
test.after(() => server.close());

const tomorrow = new Date(Date.now() + 86400000 + 5.5 * 3600e3).toISOString().slice(0, 10);
const good = { fullName: 'Test User', mobile: '+91 99539 36573', pickupLocation: 'Amb', dropLocation: 'Una', journeyDate: tomorrow, journeyTime: '10:30', tripType: 'One Way', passengers: 2 };

test('security headers present', async () => {
  const r = await call('/api/health');
  assert.ok(r.headers.get('x-content-type-options') === 'nosniff');
  assert.ok(r.headers.get('content-security-policy'));
  assert.equal(r.headers.get('x-powered-by'), null);
});
test('unknown route -> 404 JSON', async () => {
  const r = await call('/api/nope');
  assert.equal(r.status, 404);
  assert.equal((await r.json()).success, false);
});
test('booking validation rejects bad input', async () => {
  for (const [patch, msg] of [
    [{ mobile: '12345' }, /mobile/i], [{ fullName: '' }, /name/i], [{ journeyDate: '2020-01-01' }, /past/i],
    [{ tripType: 'Rocket' }, /trip/i], [{ passengers: 0 }, /passengers/i], [{ journeyTime: '25:99' }, /time/i],
  ]) {
    const r = await call('/api/bookings', { method: 'POST', body: JSON.stringify({ ...good, ...patch }) });
    assert.equal(r.status, 400, JSON.stringify(patch));
    assert.match((await r.json()).message, msg);
  }
});
test('Mongo operator injection in body is stripped, not executed', async () => {
  const r = await call('/api/admin/auth/login', { method: 'POST', headers: { 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify({ email: { $ne: '' }, password: { $ne: '' } }) });
  assert.equal(r.status, 400);
});
test('admin routes require auth', async () => {
  for (const p of ['/api/admin/dashboard', '/api/admin/bookings', '/api/admin/settings', '/api/admin/auth/me']) {
    const r = await call(p, { headers: { 'X-Requested-With': 'XMLHttpRequest' } });
    assert.equal(r.status, 401, p);
  }
});
test('admin mutations without X-Requested-With are refused (CSRF)', async () => {
  const r = await call('/api/admin/bookings/abc', { method: 'DELETE' });
  assert.equal(r.status, 403);
});
test('forged / garbage JWT rejected', async () => {
  const r = await call('/api/admin/dashboard', { headers: { Authorization: 'Bearer abc.def.ghi', 'X-Requested-With': 'XMLHttpRequest' } });
  assert.equal(r.status, 401);
});
test('no public admin registration route', async () => {
  for (const p of ['/api/admin/auth/register', '/api/auth/register', '/api/admin/register']) {
    const r = await call(p, { method: 'POST', headers: { 'X-Requested-With': 'XMLHttpRequest' }, body: '{}' });
    assert.ok([401, 404].includes(r.status), `${p} -> ${r.status}`);
  }
});
test('CORS: disallowed origin gets no allow header', async () => {
  const bad = await call('/api/health', { headers: { Origin: 'https://evil.example' } });
  assert.equal(bad.headers.get('access-control-allow-origin'), null);
});
test('Booking model validation + id format', () => {
  const b = new Booking({ ...good, mobile: '9953936573', journeyDate: new Date(), pickupLocation: 'A', dropLocation: 'B', bookingId: generateBookingId() });
  assert.equal(b.validateSync(), undefined);
  assert.match(b.bookingId, /^DDT-\d{8}-[A-Z2-9]{6}$/);
  assert.ok(new Booking({ ...good, mobile: '123' }).validateSync().errors.mobile);
});
test('CSV escapes quotes and blocks formula injection', () => {
  const csv = toCsv([{ a: '=HYPERLINK("x")', b: 'He said "hi", ok' }], [{ label: 'A', value: (r) => r.a }, { label: 'B', value: (r) => r.b }]);
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`));
  assert.ok(csv.includes('"He said ""hi"", ok"'));
});
