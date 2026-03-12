import { Hono } from 'hono'
import { sign } from 'hono/jwt'
import bcrypt from 'bcryptjs'
import db from '../db/index.js'
import { hasUsers } from '../db/schema.js'
import { JWT_SECRET } from '../middleware/auth.js'

const auth = new Hono()

auth.post('/setup', async (c) => {
  if (hasUsers()) {
    return c.json({ error: 'Configuration déjà effectuée' }, 400)
  }

  const { username, password } = await c.req.json()

  if (!username || !password || password.length < 6) {
    return c.json({ error: "Nom d'utilisateur et mot de passe (min 6 caractères) requis" }, 400)
  }

  const hash = bcrypt.hashSync(password, 10)
  const stmt = db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
  stmt.run(username, hash, 'admin')

  return c.json({ message: 'Compte administrateur créé' }, 201)
})

auth.post('/login', async (c) => {
  const { username, password } = await c.req.json()

  if (!username || !password) {
    return c.json({ error: 'Identifiants requis' }, 400)
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as any

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return c.json({ error: 'Identifiants invalides' }, 401)
  }

  const token = await sign({
    id: user.id,
    username: user.username,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24
  }, JWT_SECRET)

  return c.json({ token, user: { id: user.id, username: user.username, role: user.role } })
})

export default auth
