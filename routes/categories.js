const express = require("express")
const { body, validationResult } = require("express-validator")
const db = require("../config/database")
const { requireAdmin } = require("../middleware/auth")

const router = express.Router()

// Get all categories
router.get("/", async (req, res) => {
  try {
    const result = await db.query(`
      SELECT c.*, COUNT(i.id) as item_count 
      FROM categories c 
      LEFT JOIN items i ON c.id = i.category_id 
      GROUP BY c.id 
      ORDER BY c.name
    `)
    res.render("categories/index", { categories: result.rows })
  } catch (error) {
    console.error("Error fetching categories:", error)
    res.status(500).render("error", { message: "Failed to load categories" })
  }
})

// Show create form
router.get("/new", (req, res) => {
  res.render("categories/new", { errors: [] })
})

// Create category
router.post(
  "/",
  [body("name").trim().notEmpty().withMessage("Category name is required"), body("description").trim()],
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.render("categories/new", { errors: errors.array() })
    }

    try {
      const { name, description } = req.body
      await db.query("INSERT INTO categories (name, description) VALUES ($1, $2)", [name, description || null])
      res.redirect("/categories")
    } catch (error) {
      console.error("Error creating category:", error)
      res.render("categories/new", {
        errors: [{ msg: "Failed to create category" }],
      })
    }
  },
)

// Show edit form
router.get("/:id/edit", requireAdmin, async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM categories WHERE id = $1", [req.params.id])
    if (result.rows.length === 0) {
      return res.status(404).render("error", { message: "Category not found" })
    }
    res.render("categories/edit", { category: result.rows[0], errors: [] })
  } catch (error) {
    console.error("Error fetching category:", error)
    res.status(500).render("error", { message: "Failed to load category" })
  }
})

// Update category
router.put(
  "/:id",
  requireAdmin,
  [body("name").trim().notEmpty().withMessage("Category name is required"), body("description").trim()],
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      const result = await db.query("SELECT * FROM categories WHERE id = $1", [req.params.id])
      return res.render("categories/edit", {
        category: result.rows[0],
        errors: errors.array(),
      })
    }

    try {
      const { name, description } = req.body
      await db.query("UPDATE categories SET name = $1, description = $2 WHERE id = $3", [
        name,
        description || null,
        req.params.id,
      ])
      res.redirect("/categories")
    } catch (error) {
      console.error("Error updating category:", error)
      const result = await db.query("SELECT * FROM categories WHERE id = $1", [req.params.id])
      res.render("categories/edit", {
        category: result.rows[0],
        errors: [{ msg: "Failed to update category" }],
      })
    }
  },
)

// Delete category
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    // Delete all items in this category first
    await db.query("DELETE FROM items WHERE category_id = $1", [req.params.id])
    // Then delete the category
    await db.query("DELETE FROM categories WHERE id = $1", [req.params.id])
    res.redirect("/categories")
  } catch (error) {
    console.error("Error deleting category:", error)
    res.status(500).render("error", { message: "Failed to delete category" })
  }
})

// View category items
router.get("/:id", async (req, res) => {
  try {
    const categoryResult = await db.query("SELECT * FROM categories WHERE id = $1", [req.params.id])
    if (categoryResult.rows.length === 0) {
      return res.status(404).render("error", { message: "Category not found" })
    }

    const itemsResult = await db.query("SELECT * FROM items WHERE category_id = $1 ORDER BY name", [req.params.id])

    res.render("categories/show", {
      category: categoryResult.rows[0],
      items: itemsResult.rows,
      adminPassword: process.env.ADMIN_PASSWORD,
    })
  } catch (error) {
    console.error("Error fetching category items:", error)
    res.status(500).render("error", { message: "Failed to load category" })
  }
})

module.exports = router
