import assert from 'node:assert/strict';
import http from 'node:http';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { createApp } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';

async function run() {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind MCP test server');
  }
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const testEmail = `mcp-test-${Date.now()}@eventflow.test`;
  const otherEmail = `mcp-other-${Date.now()}@eventflow.test`;

  try {
    // 1. Unauthenticated MCP request must fail with 401
    const unauthRes = await fetch(`${baseUrl}/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', method: 'tools/list', id: 1 }),
    });
    assert.equal(unauthRes.status, 401);

    // 2. Register organizer & mint scoped MCP access token
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'MCP Organizer',
        email: testEmail,
        password: 'Password@123',
        organizationName: 'MCP Test Society',
      }),
    });
    assert.equal(regRes.status, 201);
    const jwtToken = ((await regRes.json()) as { data: { token: string } }).data.token;

    const tokenRes = await fetch(`${baseUrl}/api/settings/mcp-tokens`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwtToken}`,
      },
      body: JSON.stringify({ name: 'Integration Test Client' }),
    });
    assert.equal(tokenRes.status, 201);
    const mcpToken = ((await tokenRes.json()) as { data: { token: string } }).data.token;
    assert.ok(mcpToken.startsWith('ef_live_'));

    // 3. Connect official MCP SDK Client over StreamableHTTP
    const transport = new StreamableHTTPClientTransport(new URL(`${baseUrl}/mcp`), {
      requestInit: {
        headers: {
          Authorization: `Bearer ${mcpToken}`,
        },
      },
    });
    const client = new Client({ name: 'eventflow-test-client', version: '1.0.0' });
    await client.connect(transport);

    // 4. Verify all 9 required MCP tools are exposed
    const toolsResult = await client.listTools();
    const toolNames = toolsResult.tools.map((t) => t.name);
    const expectedTools = [
      'create_event',
      'get_events',
      'get_event_details',
      'update_event',
      'delete_event',
      'publish_event',
      'create_event_session',
      'get_event_registrations',
      'get_event_analytics',
    ];
    for (const expected of expectedTools) {
      assert.ok(toolNames.includes(expected), `Missing MCP tool: ${expected}`);
    }

    // 5. E2E Assignment Scenario: Create InnovateX 2027 via MCP
    const createResult = await client.callTool({
      name: 'create_event',
      arguments: {
        title: 'InnovateX 2027',
        description:
          'National-level student hackathon focused on FinTech, Developer Tools, and Applied Systems.',
        category: 'Hackathon',
        date: '2027-03-15',
        start_time: '09:00',
        end_time: '21:00',
        venue: 'SRM University AP',
        registration_deadline: '2027-03-10',
        capacity: 200,
        registration_fee: 299,
      },
    });
    assert.ok(!createResult.isError);
    const createdText = (createResult.content[0] as { text: string }).text;
    const createdJson = JSON.parse(createdText.slice(createdText.indexOf('{')));
    const eventId = createdJson.data.id as string;
    const slug = createdJson.data.slug as string;
    assert.ok(eventId);

    // 6. Verify dashboard REST API sees the MCP-created event
    const restListRes = await fetch(`${baseUrl}/api/events`, {
      headers: { Authorization: `Bearer ${jwtToken}` },
    });
    assert.equal(restListRes.status, 200);
    const restList = ((await restListRes.json()) as { data: Array<{ id: string; title: string }> })
      .data;
    assert.ok(restList.some((e) => e.id === eventId && e.title === 'InnovateX 2027'));

    // 7. Add session and publish via MCP
    const sessResult = await client.callTool({
      name: 'create_event_session',
      arguments: {
        event_id: eventId,
        session_title: 'Opening Ceremony & Problem Statements',
        description: 'Kickoff briefing for all participating teams.',
        start_time: '09:00',
        end_time: '10:30',
        speaker: 'Dean of Engineering',
      },
    });
    assert.ok(!sessResult.isError);

    const pubResult = await client.callTool({
      name: 'publish_event',
      arguments: { event_id: eventId },
    });
    assert.ok(!pubResult.isError);

    // 8. Register participant via Public API, then read registrations + analytics via MCP
    const publicReg = await fetch(`${baseUrl}/api/public/events/${slug}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        participantName: 'Meera Krishnan',
        participantEmail: 'meera@srmap.edu.in',
        affiliation: 'SRM University AP',
      }),
    });
    assert.equal(publicReg.status, 201);

    const mcpRegs = await client.callTool({
      name: 'get_event_registrations',
      arguments: { event_id: eventId },
    });
    assert.ok(!mcpRegs.isError);
    assert.ok((mcpRegs.content[0] as { text: string }).text.includes('Meera Krishnan'));

    const mcpAnalytics = await client.callTool({
      name: 'get_event_analytics',
      arguments: { event_id: eventId },
    });
    assert.ok(!mcpAnalytics.isError);
    assert.ok((mcpAnalytics.content[0] as { text: string }).text.includes('"activeRegistrations": 1'));

    // 9. Organizer edits event in Dashboard REST API, then MCP retrieves latest state
    const patchRes = await fetch(`${baseUrl}/api/events/${eventId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwtToken}`,
      },
      body: JSON.stringify({
        title: 'InnovateX National Hackathon 2027',
        capacity: 250,
      }),
    });
    assert.equal(patchRes.status, 200);

    const detailsResult = await client.callTool({
      name: 'get_event_details',
      arguments: { event_id: eventId },
    });
    assert.ok(!detailsResult.isError);
    const detailsText = (detailsResult.content[0] as { text: string }).text;
    assert.ok(detailsText.includes('InnovateX National Hackathon 2027'));
    assert.ok(detailsText.includes('"capacity": 250'));

    // 10. Delete confirmation check & actual deletion via MCP
    const unconfirmedDelete = await client.callTool({
      name: 'delete_event',
      arguments: { event_id: eventId, confirm: false },
    });
    assert.equal(unconfirmedDelete.isError, true);

    const confirmedDelete = await client.callTool({
      name: 'delete_event',
      arguments: { event_id: eventId, confirm: true },
    });
    assert.ok(!confirmedDelete.isError);

    // 11. Cross-tenant isolation via MCP
    const otherReg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Other MCP Org',
        email: otherEmail,
        password: 'Password@123',
        organizationName: 'Other MCP Org',
      }),
    });
    const otherJwt = ((await otherReg.json()) as { data: { token: string } }).data.token;
    const otherTokRes = await fetch(`${baseUrl}/api/settings/mcp-tokens`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${otherJwt}`,
      },
      body: JSON.stringify({ name: 'Other Client' }),
    });
    const otherMcpTok = ((await otherTokRes.json()) as { data: { token: string } }).data.token;
    const otherTransport = new StreamableHTTPClientTransport(new URL(`${baseUrl}/mcp`), {
      requestInit: { headers: { Authorization: `Bearer ${otherMcpTok}` } },
    });
    const otherClient = new Client({ name: 'other-client', version: '1.0.0' });
    await otherClient.connect(otherTransport);
    const otherEvents = await otherClient.callTool({
      name: 'get_events',
      arguments: {},
    });
    assert.ok((otherEvents.content[0] as { text: string }).text.includes('"events": []'));

    await client.close();
    await otherClient.close();
    console.log('PASS: All MCP Streamable HTTP & E2E tests passed!');
  } finally {
    await prisma.user.deleteMany({
      where: { email: { in: [testEmail, otherEmail] } },
    });
    await prisma.organization.deleteMany({
      where: { name: { in: ['MCP Test Society', 'Other MCP Org'] } },
    });
    await prisma.$disconnect();
    server.close();
  }
}

run().catch((err) => {
  console.error('MCP test failed:', err);
  process.exit(1);
});
