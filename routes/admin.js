const express = require("express")
const router = express.Router()

// Admin login form
router.get("/login", (req, res) => {
  res.render("admin/login", { error: null })
})

// Admin login
router.post("/login", (req, res) => {
  const { password } = req.body
  if (password === process.env.ADMIN_PASSWORD) {
    req.session = req.session || {}
    req.session.isAdmin = true
    res.redirect(req.query.redirect || "/")
  } else {
    res.render("admin/login", { error: "Invalid password" })
  }
})

// Admin logout
router.post("/logout", (req, res) => {
  if (req.session) {
    req.session.isAdmin = false
  }
  res.redirect("/")
})

module.exports = router
