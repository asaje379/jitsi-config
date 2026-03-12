import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { initializeDatabase } from './db/schema.js'
import auth from './routes/auth.js'
import meetings from './routes/meetings.js'
import users from './routes/users.js'
import pages from './routes/pages.js'

initializeDatabase()

const app = new Hono()

app.use('*', logger())
app.use('/public/*', serveStatic({ root: './' }))

// API routes
app.route('/api/auth', auth)
app.route('/api/meetings', meetings)
app.route('/api/users', users)

// Page routes (must be after API routes)
app.route('/', pages)

const port = parseInt(process.env.PORT || '3000')

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`Dashboard running at http://localhost:${info.port}`)
})
