export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // CORS
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }

    const headers = {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    };

    try {
      if (path === '/api/tickets' && request.method === 'GET') {
        const { results } = await env.DB.prepare(
          'SELECT * FROM tickets ORDER BY created_at DESC LIMIT 100'
        ).all();
        return Response.json(results, { headers });
      }

      if (path === '/api/tickets' && request.method === 'POST') {
        const body = await request.json();
        const id = crypto.randomUUID();
        await env.DB.prepare(
          `INSERT INTO tickets (id, title, description, status, priority, creator_id, assignee_id, parent_id, metadata)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          id,
          body.title || 'Untitled',
          body.description || '',
          body.status || 'open',
          body.priority || 'medium',
          body.creator_id || null,
          body.assignee_id || null,
          body.parent_id || null,
          JSON.stringify(body.metadata || {})
        ).run();

        await env.DB.prepare(
          'INSERT INTO events (id, ticket_id, type, content) VALUES (?, ?, ?, ?)'
        ).bind(crypto.randomUUID(), id, 'created', body.title).run();

        return Response.json({ id, success: true }, { headers, status: 201 });
      }

      if (path.startsWith('/api/tickets/') && request.method === 'PUT') {
        const id = path.split('/').pop();
        const body = await request.json();
        await env.DB.prepare(
          `UPDATE tickets SET title=?, description=?, status=?, priority=?, assignee_id=?, updated_at=datetime('now')
           WHERE id=?`
        ).bind(
          body.title,
          body.description,
          body.status,
          body.priority,
          body.assignee_id,
          id
        ).run();

        return Response.json({ success: true }, { headers });
      }

      // Static assets fallback (for Pages)
      return new Response('Not found', { status: 404, headers });
    } catch (e) {
      return Response.json({ error: e.message }, { status: 500, headers });
    }
  },
};
