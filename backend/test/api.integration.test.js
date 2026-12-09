const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { app, pool } = require('../src/server');

let server;
let apiUrl;

before(async () => {
  await pool.query('SELECT 1');
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  apiUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
  await pool.end();
});

test('login, ticket reads, creation, and updates use the synthetic MySQL database', async (t) => {
  let createdTicketId;
  t.after(async () => {
    if (createdTicketId) {
      await pool.query('DELETE FROM tickets WHERE ticket_id = ?', [createdTicketId]);
    }
  });

  const loginResponse = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'avery.jordan@example.test',
      password: 'password123'
    })
  });
  assert.equal(loginResponse.status, 200);
  const { user } = await loginResponse.json();

  const categoryResponse = await fetch(`${apiUrl}/categories`);
  assert.equal(categoryResponse.status, 200);
  const categories = await categoryResponse.json();
  assert.ok(categories.some((category) => category.name === 'Network'));

  const listResponse = await fetch(`${apiUrl}/tickets?created_by=${user.user_id}`);
  assert.equal(listResponse.status, 200);
  assert.ok((await listResponse.json()).length > 0);

  const statsResponse = await fetch(`${apiUrl}/stats`);
  assert.equal(statsResponse.status, 200);
  assert.ok((await statsResponse.json()).total_tickets >= 5);

  const ticketResponse = await fetch(`${apiUrl}/tickets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Integration test synthetic ticket',
      description: 'Created and persisted by the disposable database test.',
      category_id: categories.find((category) => category.name === 'Network').category_id,
      created_by: user.user_id,
      priority: 'High'
    })
  });
  assert.equal(ticketResponse.status, 201);
  const createdTicket = await ticketResponse.json();
  createdTicketId = createdTicket.ticket_id;
  assert.equal(createdTicket.created_by, user.user_id);

  const readResponse = await fetch(`${apiUrl}/tickets/${createdTicketId}`);
  assert.equal(readResponse.status, 200);
  assert.equal((await readResponse.json()).title, 'Integration test synthetic ticket');

  const techniciansResponse = await fetch(`${apiUrl}/users?role=technician`);
  assert.equal(techniciansResponse.status, 200);
  const technicians = await techniciansResponse.json();
  const assignmentResponse = await fetch(`${apiUrl}/tickets/${createdTicketId}/assign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ technician_id: technicians[0].user_id })
  });
  assert.equal(assignmentResponse.status, 200);
  assert.equal((await assignmentResponse.json()).assigned_to, technicians[0].user_id);

  const updateResponse = await fetch(`${apiUrl}/tickets/${createdTicketId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Resolved' })
  });
  assert.equal(updateResponse.status, 200);
  assert.equal((await updateResponse.json()).status, 'Resolved');

  const persistedResponse = await fetch(`${apiUrl}/tickets/${createdTicketId}`);
  assert.equal(persistedResponse.status, 200);
  assert.equal((await persistedResponse.json()).status, 'Resolved');
});
