import { Hono } from 'hono'
import db from '../db/index.js'
import { authMiddleware } from '../middleware/auth.js'

const meetings = new Hono()

meetings.use('*', authMiddleware)

function generateRoomName(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz'
  const part = (len: number) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  return `${part(3)}-${part(4)}-${part(3)}`
}

meetings.get('/', (c) => {
  const user = c.get('user') as { id: number; role: string }

  let rows
  if (user.role === 'admin') {
    rows = db.prepare(`
      SELECT m.*, u.username as creator_name
      FROM meetings m JOIN users u ON m.created_by = u.id
      ORDER BY m.scheduled_at ASC
    `).all()
  } else {
    rows = db.prepare(`
      SELECT m.*, u.username as creator_name
      FROM meetings m JOIN users u ON m.created_by = u.id
      WHERE m.created_by = ?
      ORDER BY m.scheduled_at ASC
    `).all(user.id)
  }

  return c.json(rows)
})

meetings.post('/', async (c) => {
  const user = c.get('user') as { id: number }
  const { title, scheduled_at } = await c.req.json()

  if (!title || !scheduled_at) {
    return c.json({ error: 'Titre et date requis' }, 400)
  }

  const room_name = generateRoomName()
  const stmt = db.prepare('INSERT INTO meetings (title, room_name, scheduled_at, created_by) VALUES (?, ?, ?, ?)')
  const result = stmt.run(title, room_name, scheduled_at, user.id)

  return c.json({ id: result.lastInsertRowid, title, room_name, scheduled_at, created_by: user.id }, 201)
})

meetings.delete('/:id', (c) => {
  const user = c.get('user') as { id: number; role: string }
  const meetingId = parseInt(c.req.param('id'))

  const meeting = db.prepare('SELECT * FROM meetings WHERE id = ?').get(meetingId) as any
  if (!meeting) {
    return c.json({ error: 'Réunion introuvable' }, 404)
  }

  if (user.role !== 'admin' && meeting.created_by !== user.id) {
    return c.json({ error: 'Non autorisé' }, 403)
  }

  db.prepare('DELETE FROM meetings WHERE id = ?').run(meetingId)
  return c.json({ message: 'Réunion supprimée' })
})

meetings.get('/:roomName', (c) => {
  const roomName = c.req.param('roomName')
  const meeting = db.prepare(`
    SELECT m.*, u.username as creator_name
    FROM meetings m JOIN users u ON m.created_by = u.id
    WHERE m.room_name = ?
  `).get(roomName)

  if (!meeting) {
    return c.json({ error: 'Réunion introuvable' }, 404)
  }

  return c.json(meeting)
})

export default meetings
