// Simple session simulation using memory (not for production)
const sessions = new Map()

const requireAdmin = (req, res, next) => {
  const sessionId = req.headers["x-session-id"] || "default"
  const session = sessions.get(sessionId)

  // For simplicity, we'll use a query parameter for admin access
  const adminPassword = req.query.admin || req.body.admin

  if (adminPassword === process.env.ADMIN_PASSWORD) {
    sessions.set(sessionId, { isAdmin: true })
    return next()
  }

  if (session && session.isAdmin) {
    return next()
  }

  // Redirect to admin login with return URL
  const returnUrl = encodeURIComponent(req.originalUrl)
  res.redirect(`/admin/login?redirect=${returnUrl}`)
}

module.exports = { requireAdmin }
