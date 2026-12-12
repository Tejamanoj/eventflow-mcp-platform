import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';

async function run() {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind test server');
  }
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const uniqueEmail = `api-test-${Date.now()}@eventflow.test`;
  const otherEmail = `api-other-${Date.now()}@eventflow.test`;
  let createdEventId = '';
  let createdSlug = '';

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    const healthBody = (await healthRes.json()) as { database: string; aiDependencies: string };
    assert.equal(healthBody.database, 'connected');
    assert.equal(healthBody.aiDependencies, 'none');

    // 2. Register organizer
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Organizer',
        email: uniqueEmail,
        password: 'Password@123',
        organizationName: 'API Test Org',
      }),
    });
    assert.equal(regRes.status, 201);
    const regData = (await regRes.json()) as { data: { token: string } };
    const token = regData.data.token;
    assert.ok(token);

    // 3. Create event
    const createRes = await fetch(`${baseUrl}/api/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: 'API Integration Summit 2027',
        description: 'Testing full PostgreSQL persistence for EventFlow REST APIs.',
        category: 'Conference',
        date: '2027-06-20',
        startTime: '09:30',
        endTime: '17:30',
        venue: 'Hyderabad Convention Center',
        registrationDeadline: '2027-06-15',
        capacity: 2,
        registrationFeeInr: 499,
      }),
    });
    assert.equal(createRes.status, 201);
    const createdEvent = ((await createRes.json()) as { data: { id: string; slug: string } }).data;
    createdEventId = createdEvent.id;
    createdSlug = createdEvent.slug;

    // 4. Add session
    const sessionRes = await fetch(`${baseUrl}/api/events/${createdEventId}/sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: 'Opening Architecture Keynote',
        description: 'Zero-AI MCP SaaS system design.',
        startTime: '09:30',
        endTime: '10:30',
        speaker: 'Test Architect',
      }),
    });
    assert.equal(sessionRes.status, 201);

    // 5. Publish event
    const pubRes = await fetch(`${baseUrl}/api/events/${createdEventId}/publish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(pubRes.status, 200);

    // 6. Public page & registration
    const publicRes = await fetch(`${baseUrl}/api/public/events/${createdSlug}`);
    assert.equal(publicRes.status, 200);

    const p1Res = await fetch(`${baseUrl}/api/public/events/${createdSlug}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        participantName: 'Attendee One',
        participantEmail: 'one@example.com',
        affiliation: 'SRM AP',
      }),
    });
    assert.equal(p1Res.status, 201);
    const p1Body = (await p1Res.json()) as { data: { status: string } };
    assert.equal(p1Body.data.status, 'PAYMENT_PENDING');

    // Duplicate registration rejected
    const dupRes = await fetch(`${baseUrl}/api/public/events/${createdSlug}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        participantName: 'Attendee One',
        participantEmail: 'one@example.com',
      }),
    });
    assert.equal(dupRes.status, 409);

    // Fill second seat and verify capacity guard
    const p2Res = await fetch(`${baseUrl}/api/public/events/${createdSlug}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        participantName: 'Attendee Two',
        participantEmail: 'two@example.com',
      }),
    });
    assert.equal(p2Res.status, 201);

    const p3Res = await fetch(`${baseUrl}/api/public/events/${createdSlug}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        participantName: 'Attendee Three',
        participantEmail: 'three@example.com',
      }),
    });
    assert.equal(p3Res.status, 400);

    // 7. Cross-tenant authorization check
    const otherRegRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Other User',
        email: otherEmail,
        password: 'Password@123',
        organizationName: 'Other Org',
      }),
    });
    const otherToken = ((await otherRegRes.json()) as { data: { token: string } }).data.token;
    const hijackRes = await fetch(`${baseUrl}/api/events/${createdEventId}`, {
      headers: { Authorization: `Bearer ${otherToken}` },
    });
    assert.equal(hijackRes.status, 404);

    // 8. Overview stats check
    const overviewRes = await fetch(`${baseUrl}/api/analytics/overview`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(overviewRes.status, 200);
    const overviewData = (await overviewRes.json()) as {
      data: { stats: { totalEvents: number; totalRegistrations: number } };
    };
    assert.equal(overviewData.data.stats.totalEvents, 1);
    assert.equal(overviewData.data.stats.totalRegistrations, 2);

    console.log('PASS: All REST API & PostgreSQL persistence tests passed!');
  } finally {
    await prisma.user.deleteMany({
      where: { email: { in: [uniqueEmail, otherEmail] } },
    });
    await prisma.organization.deleteMany({
      where: { name: { in: ['API Test Org', 'Other Org'] } },
    });
    await prisma.$disconnect();
    server.close();
  }
}

run().catch((err) => {
  console.error('API test failed:', err);
  process.exit(1);
});
