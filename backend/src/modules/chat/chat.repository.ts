import type {
  BookingDraftData,
  ChatMessage,
  ChatMessageMeta,
  ChatRole,
  ChatSession,
} from '@careslot/shared';
import { pool } from '../../db/pool';

interface Owner {
  businessId: string;
  userId: string;
}

const SESSION_COLUMNS = `id, title, status, booking_draft AS "bookingDraft",
  last_message_at AS "lastMessageAt", created_at AS "createdAt"`;

const MESSAGE_COLUMNS = `id, session_id AS "sessionId", role, content, metadata, created_at AS "createdAt"`;

export async function createSession(owner: Owner): Promise<ChatSession> {
  const { rows } = await pool.query<ChatSession>(
    `INSERT INTO chat_sessions (business_id, user_id) VALUES ($1, $2) RETURNING ${SESSION_COLUMNS}`,
    [owner.businessId, owner.userId],
  );
  return rows[0]!;
}

export async function findSession(owner: Owner, id: string): Promise<ChatSession | null> {
  const { rows } = await pool.query<ChatSession>(
    `SELECT ${SESSION_COLUMNS} FROM chat_sessions
     WHERE business_id = $1 AND user_id = $2 AND id = $3`,
    [owner.businessId, owner.userId, id],
  );
  return rows[0] ?? null;
}

export async function findLatestActiveSession(owner: Owner): Promise<ChatSession | null> {
  const { rows } = await pool.query<ChatSession>(
    `SELECT ${SESSION_COLUMNS} FROM chat_sessions
     WHERE business_id = $1 AND user_id = $2 AND status = 'active'
     ORDER BY last_message_at DESC LIMIT 1`,
    [owner.businessId, owner.userId],
  );
  return rows[0] ?? null;
}

export async function listSessions(owner: Owner, limit: number): Promise<ChatSession[]> {
  const { rows } = await pool.query<ChatSession>(
    `SELECT ${SESSION_COLUMNS} FROM chat_sessions
     WHERE business_id = $1 AND user_id = $2
     ORDER BY last_message_at DESC LIMIT $3`,
    [owner.businessId, owner.userId, limit],
  );
  return rows;
}

export async function closeActiveSessions(owner: Owner): Promise<void> {
  await pool.query(
    `UPDATE chat_sessions SET status = 'closed'
     WHERE business_id = $1 AND user_id = $2 AND status = 'active'`,
    [owner.businessId, owner.userId],
  );
}

// Inserts the message and bumps the session in one statement.
// The first user message also becomes the session title.
export async function insertMessage(
  sessionId: string,
  role: ChatRole,
  content: string,
  metadata: ChatMessageMeta = {},
): Promise<ChatMessage> {
  const { rows } = await pool.query<ChatMessage>(
    `WITH msg AS (
       INSERT INTO chat_messages (session_id, role, content, metadata)
       VALUES ($1, $2, $3, $4) RETURNING ${MESSAGE_COLUMNS}
     ), touch AS (
       UPDATE chat_sessions
       SET last_message_at = now(),
           title = COALESCE(title, CASE WHEN $2 = 'user' THEN left($3, 60) END)
       WHERE id = $1
     )
     SELECT * FROM msg`,
    [sessionId, role, content, metadata],
  );
  return rows[0]!;
}

// The newest messages, returned oldest first
export async function recentMessages(sessionId: string, limit: number): Promise<ChatMessage[]> {
  const { rows } = await pool.query<ChatMessage>(
    `SELECT * FROM (
       SELECT ${MESSAGE_COLUMNS} FROM chat_messages
       WHERE session_id = $1 ORDER BY created_at DESC, id DESC LIMIT $2
     ) latest ORDER BY "createdAt", id`,
    [sessionId, limit],
  );
  return rows;
}

export async function updateDraft(sessionId: string, draft: BookingDraftData): Promise<void> {
  await pool.query(`UPDATE chat_sessions SET booking_draft = $2 WHERE id = $1`, [sessionId, draft]);
}
