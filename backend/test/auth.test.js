/**
 * auth.test.js — End-to-end auth test suite
 * Run: node test/auth.test.js
 *
 * Tests:
 *  [REGISTER]
 *    1. Missing fields
 *    2. Weak password (fails schema validation)
 *    3. Successful registration + password hash check
 *    4. Duplicate email
 *
 *  [LOGIN]
 *    5. Missing fields
 *    6. Wrong password
 *    7. Non-existent email
 *    8. Successful login + JWT structure check
 *
 *  [PROTECTED ROUTE — /api/auth/me]
 *    9.  No token → 401
 *    10. Malformed token → 401
 *    11. Valid token → 200 + correct user data
 *
 *  [ROLE GUARD — /api/auth/admin]
 *    12. User role → 403
 *    13. Admin role → 200  (promoted directly in DB for test)
 *
 *  [PASSWORD HASH]
 *    14. Raw password must NOT appear in DB document
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import User from '../src/models/User.js';

const BASE = 'http://localhost:5000/api/auth';
const TEST_EMAIL = `authtest_${Date.now()}@example.com`;
const TEST_PASS  = 'AuthTest@99';
const TEST_NAME  = 'Auth Tester';

let passed = 0;
let failed = 0;
let testToken = '';
let testUserId = '';

// ── Helpers ───────────────────────────────────────────────────────────────────

const post = async (path, body, headers = {}) => {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

const get = async (path, headers = {}) => {
  const res = await fetch(`${BASE}${path}`, { headers });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

const assert = (label, condition, detail = '') => {
  if (condition) {
    console.log(`  ✅ PASS  ${label}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL  ${label}${detail ? `  →  ${detail}` : ''}`);
    failed++;
  }
};

// ── Test runner ───────────────────────────────────────────────────────────────

console.log('\n══════════════════════════════════════════');
console.log('  AUTH TEST SUITE');
console.log('══════════════════════════════════════════\n');

// ── [REGISTER] ────────────────────────────────────────────────────────────────
console.log('── REGISTER ──────────────────────────────');

// 1. Missing fields
{
  const { status, data } = await post('/register', { email: TEST_EMAIL });
  assert(
    '1. Missing fields → 400',
    status === 400,
    `got ${status}: ${data.message}`
  );
}

// 2. Weak password (no special char / uppercase)
{
  const { status, data } = await post('/register', {
    name: TEST_NAME, email: TEST_EMAIL, password: 'weakpass',
  });
  assert(
    '2. Weak password → 400',
    status === 400,
    `got ${status}: ${data.message}`
  );
}

// 3. Successful registration
{
  const { status, data } = await post('/register', {
    name: TEST_NAME, email: TEST_EMAIL, password: TEST_PASS,
  });
  assert('3. Register success → 201',     status === 201,           `got ${status}`);
  assert('3. Returns JWT token',          typeof data.token === 'string' && data.token.length > 20);
  assert('3. Returns user object',        data.data?.email === TEST_EMAIL);
  assert('3. Role defaults to "user"',    data.data?.role === 'user');
  assert('3. Password NOT in response',   !JSON.stringify(data).includes(TEST_PASS));

  testToken  = data.token;
  testUserId = data.data?.id;
}

// 4. Duplicate email
{
  const { status, data } = await post('/register', {
    name: TEST_NAME, email: TEST_EMAIL, password: TEST_PASS,
  });
  assert(
    '4. Duplicate email → 409',
    status === 409,
    `got ${status}: ${data.message}`
  );
}

// ── [LOGIN] ───────────────────────────────────────────────────────────────────
console.log('\n── LOGIN ─────────────────────────────────');

// 5. Missing fields
{
  const { status } = await post('/login', { email: TEST_EMAIL });
  assert('5. Missing password → 400', status === 400, `got ${status}`);
}

// 6. Wrong password
{
  const { status, data } = await post('/login', {
    email: TEST_EMAIL, password: 'WrongPass@1',
  });
  assert(
    '6. Wrong password → 401',
    status === 401,
    `got ${status}: ${data.message}`
  );
}

// 7. Non-existent email
{
  const { status, data } = await post('/login', {
    email: 'nobody@nowhere.com', password: TEST_PASS,
  });
  assert(
    '7. Non-existent email → 401',
    status === 401,
    `got ${status}: ${data.message}`
  );
}

// 8. Successful login + JWT structure
{
  const { status, data } = await post('/login', {
    email: TEST_EMAIL, password: TEST_PASS,
  });
  assert('8. Login success → 200',         status === 200,                       `got ${status}`);
  assert('8. Returns JWT token',           typeof data.token === 'string');
  assert('8. Password NOT in response',    !JSON.stringify(data).includes(TEST_PASS));

  // Decode and inspect the token (without verification — just structure)
  const decoded = jwt.decode(data.token);
  assert('8. JWT payload has id',          !!decoded?.id);
  assert('8. JWT payload has role',        decoded?.role === 'user');
  assert('8. JWT has expiry (exp)',         !!decoded?.exp);
  assert('8. JWT algorithm is HS256',      (() => {
    const [header] = data.token.split('.');
    const parsed = JSON.parse(Buffer.from(header, 'base64url').toString());
    return parsed.alg === 'HS256';
  })());

  testToken = data.token; // refresh token for /me tests
}

// ── [PROTECTED ROUTE] ─────────────────────────────────────────────────────────
console.log('\n── PROTECTED ROUTE (/me) ─────────────────');

// 9. No token
{
  const { status } = await get('/me');
  assert('9.  No token → 401', status === 401, `got ${status}`);
}

// 10. Malformed / invalid token
{
  const { status } = await get('/me', { Authorization: 'Bearer this.is.garbage' });
  assert('10. Invalid token → 401', status === 401, `got ${status}`);
}

// 11. Valid token → user data
{
  const { status, data } = await get('/me', { Authorization: `Bearer ${testToken}` });
  assert('11. Valid token → 200',               status === 200,               `got ${status}`);
  assert('11. Returns correct email',           data.data?.email === TEST_EMAIL);
  assert('11. Password NOT in /me response',    !JSON.stringify(data).includes('password'));
}

// ── [ROLE GUARD] ──────────────────────────────────────────────────────────────
console.log('\n── ROLE GUARD (/admin) ───────────────────');

// 12. User role → 403
{
  const { status } = await get('/admin', { Authorization: `Bearer ${testToken}` });
  assert('12. User role on admin route → 403', status === 403, `got ${status}`);
}

// 13. Admin role → 200 (promote the test user directly in DB)
{
  await mongoose.connect(process.env.MONGO_URI);
  await User.findByIdAndUpdate(testUserId, { role: 'admin' });

  // Re-login to get a fresh token with role: admin
  const { data: loginData } = await post('/login', {
    email: TEST_EMAIL, password: TEST_PASS,
  });
  const adminToken = loginData.token;

  const { status } = await get('/admin', { Authorization: `Bearer ${adminToken}` });
  assert('13. Admin role on admin route → 200', status === 200, `got ${status}`);
}

// ── [PASSWORD HASH] ───────────────────────────────────────────────────────────
console.log('\n── PASSWORD HASH (DB inspection) ─────────');

// 14. Raw password must not be in DB
{
  const userDoc = await User.findById(testUserId).select('+password');
  assert(
    '14. Password is bcrypt-hashed in DB',
    userDoc.password?.startsWith('$2') && userDoc.password !== TEST_PASS,
    `stored: ${userDoc.password?.slice(0, 10)}...`
  );
  assert(
    '14. Hash length is 60 chars (bcrypt)',
    userDoc.password?.length === 60,
    `length: ${userDoc.password?.length}`
  );
}

// ── Cleanup ───────────────────────────────────────────────────────────────────
await User.findByIdAndDelete(testUserId);
await mongoose.disconnect();

// ── Summary ───────────────────────────────────────────────────────────────────
console.log('\n══════════════════════════════════════════');
console.log(`  RESULTS:  ${passed} passed  |  ${failed} failed`);
console.log('══════════════════════════════════════════\n');

if (failed > 0) process.exit(1);
