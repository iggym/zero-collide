"""zero-collide local SQLite SDK for agents."""
import sqlite3
import json
import uuid
from datetime import datetime
from pathlib import Path

class TicketDB:
    def __init__(self, path="tickets.db"):
        self.path = path
        self._init_db()

    def _init_db(self):
        conn = sqlite3.connect(self.path)
        conn.executescript(Path(__file__).parent.parent.joinpath("schema.sql").read_text())
        conn.commit()
        conn.close()

    def _conn(self):
        return sqlite3.connect(self.path)

    def create_ticket(self, title, description="", status="open", priority="medium",
                      creator_id=None, assignee_id=None, parent_id=None, metadata=None):
        tid = str(uuid.uuid4())
        with self._conn() as conn:
            conn.execute(
                """INSERT INTO tickets (id, title, description, status, priority,
                   creator_id, assignee_id, parent_id, metadata)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (tid, title, description, status, priority,
                 creator_id, assignee_id, parent_id, json.dumps(metadata or {}))
            )
            conn.execute(
                "INSERT INTO events (id, ticket_id, type, content) VALUES (?, ?, ?, ?)",
                (str(uuid.uuid4()), tid, "created", title)
            )
        return {"id": tid}

    def list_tickets(self, status=None, assignee_id=None, limit=50):
        q = "SELECT * FROM tickets WHERE 1=1"
        params = []
        if status:
            q += " AND status = ?"
            params.append(status)
        if assignee_id:
            q += " AND assignee_id = ?"
            params.append(assignee_id)
        q += " ORDER BY created_at DESC LIMIT ?"
        params.append(limit)
        with self._conn() as conn:
            conn.row_factory = sqlite3.Row
            return [dict(r) for r in conn.execute(q, params)]

    def update_status(self, ticket_id, status, notes=""):
        with self._conn() as conn:
            conn.execute(
                "UPDATE tickets SET status=?, updated_at=datetime('now') WHERE id=?",
                (status, ticket_id)
            )
            if notes:
                conn.execute(
                    "INSERT INTO events (id, ticket_id, type, content) VALUES (?, ?, ?, ?)",
                    (str(uuid.uuid4()), ticket_id, "status_change", notes)
                )
        return {"success": True}
