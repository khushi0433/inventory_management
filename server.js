const express = require("express")
const path = require("path")
const methodOverride = require("method-override")
require("dotenv").config()

const categoryRoutes = require("./routes/categories")
const itemRoutes = require("./routes/items")
const adminRoutes = require("./routes/admin")

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(methodOverride("_method"))
app.use(express.static("public"))

// View engine setup
app.set("view engine", "ejs")
app.set("views", path.join(__dirname, "views"))

// Routes
app.use("/categories", categoryRoutes)
app.use("/items", itemRoutes)
app.use("/admin", adminRoutes)

// Home route
app.get("/", async (req, res) => {
  try {
    const db = require("./config/database")
    const result = await db.query(`
      SELECT c.*, COUNT(i.id) as item_count 
      FROM categories c 
      LEFT JOIN items i ON c.id = i.category_id 
      GROUP BY c.id 
      ORDER BY c.name
    `)
    res.render("index", { categories: result.rows })
  } catch (error) {
    console.error("Error fetching categories:", error)
    res.status(500).render("error", { message: "Failed to load categories" })
  }
})

// Error handling middleware
app.use((req, res) => {
  res.status(404).render("error", { message: "Page not found" })
})

app.use((error, req, res, next) => {
  console.error(error)
  res.status(500).render("error", { message: "Internal server error" })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
