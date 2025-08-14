const { Pool } = require("pg")
const fs = require("fs")
const path = require("path")
require("dotenv").config()

async function setupDatabase() {
  const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  })

  try {
    console.log("Setting up database...")

    const sqlScript = fs.readFileSync(path.join(__dirname, "setup-database.sql"), "utf8")

    await pool.query(sqlScript)
    console.log("Database setup completed successfully!")
  } catch (error) {
    console.error("Error setting up database:", error)
  } finally {
    await pool.end()
  }
}

setupDatabase()
