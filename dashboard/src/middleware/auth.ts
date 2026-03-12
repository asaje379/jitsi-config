import { Context, Next } from 'hono'
import { verify } from 'hono/jwt'
import { hasUsers } from '../db/schema.js'

const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production'

export { JWT_SECRET }

export async function authMiddleware(c: Context, next: Next) {
  if (!hasUsers()) {
    return c.redirect('/setup')
  }

  const authHeader = c.req.header('Authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const accept = c.req.header('Accept') || ''
    if (accept.includes('text/html')) {
      return c.redirect('/login')
    }
    return c.json({ error: 'Non autorisé' }, 401)
  }

  const token = authHeader.split(' ')[1]
  try {
    const payload = await verify(token, JWT_SECRET, 'HS256')
    c.set('user', payload)
    await next()
  } catch {
    const accept = c.req.header('Accept') || ''
    if (accept.includes('text/html')) {
      return c.redirect('/login')
    }
    return c.json({ error: 'Token invalide' }, 401)
  }
}

export async function adminMiddleware(c: Context, next: Next) {
  const user = c.get('user') as { role: string }
  if (user.role !== 'admin') {
    return c.json({ error: 'Accès réservé aux administrateurs' }, 403)
  }
  await next()
}
