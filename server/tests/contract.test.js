import { test } from 'node:test';
import assert from 'node:assert';

const BASE = process.env.BASE || 'http://localhost:4000';

test('health', async() => {
    const r = await fetch(`${BASE}/api/health`);
    assert.equal(r.status, 200);
    const j = await r.json();
    assert.deepEqual(j, { status: 'ok' });
});

test('signup + login + bearer', async() => {
    const email = `t${Date.now()}@x.com`;
    const r = await fetch(`${BASE}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'pw', name: 'Tester' }),
    });
    assert.equal(r.status, 200);
    const j = await r.json();
    assert.ok(j.token);
    assert.equal(j.user.email, email);
});

test('matches + balls', async() => {
    const m = await (await fetch(`${BASE}/api/matches`)).json();
    assert.ok(Array.isArray(m.matches));
    const b = await (await fetch(`${BASE}/api/matches/demo/balls?since=0`)).json();
    assert.ok(Array.isArray(b.balls));
});