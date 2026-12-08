# zero-collide

Zero-cost, portable, agent-native ticketing system.

Built for easy integration with AI agents. Stores data in exportable SQLite databases (local or Cloudflare D1).

Inspired by the idea that ticketing systems are unreasonably effective for human-to-agent and agent-to-agent communication (Harrison Chase).

## Features

- SQLite / D1 backend — fully exportable
- Simple REST API perfect for agents
- Clean web UX dashboard
- Supports the 4 modes: human↔human, human→agent, agent→human, agent→agent
- Hierarchical tickets, audit log, status machine
- Zero cost to run (local or Cloudflare free tier)

## Quick Start (Cloudflare Pages + Workers + D1)

1. Clone the repo
2. `npm install`
3. Create D1 database: `npx wrangler d1 create zero-collide`
4. Update `wrangler.toml` with the database_id from the output
5. Apply schema: `npx wrangler d1 execute zero-collide --file=./schema.sql`
6. `npx wrangler deploy`

Your app will be live on *.workers.dev or custom domain.

## Local SQLite (Python)

See `python/` directory for a pure-stdlib SDK and CLI that uses a local `tickets.db` file. Perfect for agents running with code execution.

## Agent Integration

- Function calling schemas in `/tools/`
- Simple HTTP API (`/api/tickets`)
- MCP-compatible patterns

## Export

- Local: just copy `tickets.db`
- Cloudflare D1: use `wrangler d1 export` or the built-in export endpoint

## Monetization ready

Open core. Hosted multi-user version can be layered on top with auth, teams, and analytics.
