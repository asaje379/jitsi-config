import { Hono } from 'hono'
import { hasUsers } from '../db/schema.js'
import { loginPage } from '../views/login.js'
import { setupPage } from '../views/setup.js'
import { dashboardPage } from '../views/dashboard.js'
import { meetingNewPage } from '../views/meeting-new.js'
import { meetingRoomPage } from '../views/meeting-room.js'
import { joinPage } from '../views/join.js'
import { adminUsersPage } from '../views/admin-users.js'

const pages = new Hono()

pages.get('/', (c) => {
  if (!hasUsers()) return c.redirect('/setup')
  return c.redirect('/login')
})

pages.get('/login', (c) => {
  if (!hasUsers()) return c.redirect('/setup')
  return c.html(loginPage())
})

pages.get('/setup', (c) => {
  if (hasUsers()) return c.notFound()
  return c.html(setupPage())
})

pages.get('/dashboard', (c) => {
  if (!hasUsers()) return c.redirect('/setup')
  return c.html(dashboardPage())
})

// IMPORTANT: /dashboard/meeting/new MUST be before /dashboard/meeting/:roomName
pages.get('/dashboard/meeting/new', (c) => {
  if (!hasUsers()) return c.redirect('/setup')
  return c.html(meetingNewPage())
})

pages.get('/dashboard/meeting/:roomName', (c) => {
  if (!hasUsers()) return c.redirect('/setup')
  return c.html(meetingRoomPage(c.req.param('roomName')))
})

pages.get('/dashboard/admin/users', (c) => {
  if (!hasUsers()) return c.redirect('/setup')
  return c.html(adminUsersPage())
})

// Public join page - no auth required
pages.get('/join/:roomName', (c) => {
  return c.html(joinPage(c.req.param('roomName')))
})

export default pages
