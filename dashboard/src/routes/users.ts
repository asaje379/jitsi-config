import { Hono } from 'hono'
import bcrypt from 'bcryptjs'
import db from '../db/index.js'
import { authMiddleware, adminMiddleware } from '../middleware/auth.js'

const users = new Hono()

users.use('*', authMiddleware)
users.use('*', adminMiddleware)

users.get('/', (c) => {
  const rows = db.prepare('SELECT id, username, role, created_at FROM users ORDER BY created_at ASC').all()
  return c.json(rows)
})

users.post('/', async (c) => {
  const { username, password, role } = await c.req.json()

  if (!username || !password || password.length < 6) {
    return c.json({ error: "Nom d'utilisateur et mot de passe (min 6 caractères) requis" }, 400)
  }

  const validRole = role === 'admin' ? 'admin' : 'user'
  const hash = bcrypt.hashSync(password, 10)

  try {
    const stmt = db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
    const result = stmt.run(username, hash, validRole)
    return c.json({ id: result.lastInsertRowid, username, role: validRole }, 201)
  } catch (e: any) {
    if (e.message.includes('UNIQUE constraint')) {
      return c.json({ error: "Ce nom d'utilisateur existe déjà" }, 409)
    }
    throw e
  }
})

users.delete('/:id', (c) => {
  const currentUser = c.get('user') as { id: number }
  const userId = parseInt(c.req.param('id'))

  if (userId === currentUser.id) {
    return c.json({ error: 'Impossible de supprimer votre propre compte' }, 400)
  }

  const result = db.prepare('DELETE FROM users WHERE id = ?').run(userId)
  if (result.changes === 0) {
    return c.json({ error: 'Utilisateur introuvable' }, 404)
  }

  return c.json({ message: 'Utilisateur supprimé' })
})

export default users
