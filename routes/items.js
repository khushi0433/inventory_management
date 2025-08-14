const express = require("express")
const { body, validationResult } = require("express-validator")
const db = require("../config/database")
const { requireAdmin } = require("../middleware/auth")

const router = express.Router()

// Show create form
router.get("/new", async (req, res) => {
  try {
    const categoriesResult = await db.query("SELECT * FROM categories ORDER BY name")
    res.render("items/new", {
      categories: categoriesResult.rows,
      errors: [],
      categoryId: req.query.category_id || "",
    })
  } catch (error) {
    console.error("Error fetching categories:", error)
    res.status(500).render("error", { message: "Failed to load form" })
  }
})

// Get all items
router.get("/", async (req, res) => {
  try {
    const result = await db.query(`
      SELECT i.*, c.name as category_name 
      FROM items i 
      JOIN categories c ON i.category_id = c.id 
      ORDER BY i.name
    `)
    res.render("items/index", {
      items: result.rows,
      adminPassword: process.env.ADMIN_PASSWORD,
    })
  } catch (error) {
    console.error("Error fetching items:", error)
    res.status(500).render("error", { message: "Failed to load items" })
  }
})

// View single item
router.get("/:id", async (req, res) => {
  try {
    const result = await db.query(
      `
      SELECT i.*, c.name as category_name, c.id as category_id
      FROM items i 
      JOIN categories c ON i.category_id = c.id 
      WHERE i.id = $1
    `,
      [req.params.id],
    )

    if (result.rows.length === 0) {
      return res.status(404).render("error", { message: "Item not found" })
    }

    res.render("items/show", {
      item: result.rows[0],
      adminPassword: process.env.ADMIN_PASSWORD,
    })
  } catch (error) {
    console.error("Error fetching item:", error)
    res.status(500).render("error", { message: "Failed to load item" })
  }
})

// Create item
router.post(
  "/",
  [
    body("name").trim().notEmpty().withMessage("Item name is required"),
    body("description").trim(),
    body("quantity").isInt({ min: 0 }).withMessage("Quantity must be a non-negative number"),
    body("price").isFloat({ min: 0 }).withMessage("Price must be a non-negative number"),
    body("category_id").isInt().withMessage("Please select a category"),
  ],
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      try {
        const categoriesResult = await db.query("SELECT * FROM categories ORDER BY name")
        return res.render("items/new", {
          categories: categoriesResult.rows,
          errors: errors.array(),
          categoryId: req.body.category_id || "",
        })
      } catch (error) {
        console.error("Error fetching categories for validation errors:", error)
        return res.status(500).render("error", { message: "Failed to load form" })
      }
    }

    try {
      const { name, description, quantity, price, category_id } = req.body
      await db.query(
        "INSERT INTO items (name, description, quantity, price, category_id) VALUES ($1, $2, $3, $4, $5)",
        [name, description || null, Number.parseInt(quantity), Number.parseFloat(price), Number.parseInt(category_id)],
      )
      res.redirect(`/categories/${category_id}`)
    } catch (error) {
      console.error("Error creating item:", error)
      try {
        const categoriesResult = await db.query("SELECT * FROM categories ORDER BY name")
        res.render("items/new", {
          categories: categoriesResult.rows,
          errors: [{ msg: "Failed to create item" }],
          categoryId: req.body.category_id || "",
        })
      } catch (dbError) {
        console.error("Error fetching categories for creation error:", dbError)
        res.status(500).render("error", { message: "Failed to create item" })
      }
    }
  },
)

// Show edit form
router.get("/:id/edit", requireAdmin, async (req, res) => {
  try {
    const itemResult = await db.query("SELECT * FROM items WHERE id = $1", [req.params.id])
    if (itemResult.rows.length === 0) {
      return res.status(404).render("error", { message: "Item not found" })
    }

    const categoriesResult = await db.query("SELECT * FROM categories ORDER BY name")
    res.render("items/edit", {
      item: itemResult.rows[0],
      categories: categoriesResult.rows,
      errors: [],
    })
  } catch (error) {
    console.error("Error fetching item:", error)
    res.status(500).render("error", { message: "Failed to load item" })
  }
})

// Update item
router.put(
  "/:id",
  requireAdmin,
  [
    body("name").trim().notEmpty().withMessage("Item name is required"),
    body("description").trim(),
    body("quantity").isInt({ min: 0 }).withMessage("Quantity must be a non-negative number"),
    body("price").isFloat({ min: 0 }).withMessage("Price must be a non-negative number"),
    body("category_id").isInt().withMessage("Please select a category"),
  ],
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      const itemResult = await db.query("SELECT * FROM items WHERE id = $1", [req.params.id])
      const categoriesResult = await db.query("SELECT * FROM categories ORDER BY name")
      return res.render("items/edit", {
        item: itemResult.rows[0],
        categories: categoriesResult.rows,
        errors: errors.array(),
      })
    }

    try {
      const { name, description, quantity, price, category_id } = req.body
      await db.query(
        "UPDATE items SET name = $1, description = $2, quantity = $3, price = $4, category_id = $5 WHERE id = $6",
        [
          name,
          description || null,
          Number.parseInt(quantity),
          Number.parseFloat(price),
          Number.parseInt(category_id),
          req.params.id,
        ],
      )
      res.redirect(`/categories/${category_id}`)
    } catch (error) {
      console.error("Error updating item:", error)
      const itemResult = await db.query("SELECT * FROM items WHERE id = $1", [req.params.id])
      const categoriesResult = await db.query("SELECT * FROM categories ORDER BY name")
      res.render("items/edit", {
        item: itemResult.rows[0],
        categories: categoriesResult.rows,
        errors: [{ msg: "Failed to update item" }],
      })
    }
  },
)

// Delete item
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const itemResult = await db.query("SELECT category_id FROM items WHERE id = $1", [req.params.id])
    if (itemResult.rows.length === 0) {
      return res.status(404).render("error", { message: "Item not found" })
    }

    const categoryId = itemResult.rows[0].category_id
    await db.query("DELETE FROM items WHERE id = $1", [req.params.id])
    res.redirect(`/categories/${categoryId}`)
  } catch (error) {
    console.error("Error deleting item:", error)
    res.status(500).render("error", { message: "Failed to delete item" })
  }
})

module.exports = router
