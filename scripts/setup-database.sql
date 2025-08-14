-- Create database (run this manually in PostgreSQL)
-- CREATE DATABASE inventory_db;

-- Connect to the database and run the following:

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create items table
CREATE TABLE IF NOT EXISTS items (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    quantity INTEGER NOT NULL DEFAULT 0,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    category_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_items_category_id ON items(category_id);
CREATE INDEX IF NOT EXISTS idx_categories_name ON categories(name);
CREATE INDEX IF NOT EXISTS idx_items_name ON items(name);

-- Insert sample data
INSERT INTO categories (name, description) VALUES 
    ('Electronics', 'Electronic devices and accessories'),
    ('Books', 'Books and educational materials'),
    ('Clothing', 'Apparel and fashion items')
ON CONFLICT (name) DO NOTHING;

-- Get category IDs for sample items
DO $$
DECLARE
    electronics_id INTEGER;
    books_id INTEGER;
    clothing_id INTEGER;
BEGIN
    SELECT id INTO electronics_id FROM categories WHERE name = 'Electronics';
    SELECT id INTO books_id FROM categories WHERE name = 'Books';
    SELECT id INTO clothing_id FROM categories WHERE name = 'Clothing';
    
    -- Insert sample items
    INSERT INTO items (name, description, quantity, price, category_id) VALUES 
        ('Laptop', 'High-performance laptop computer', 5, 999.99, electronics_id),
        ('Smartphone', 'Latest model smartphone', 10, 699.99, electronics_id),
        ('Programming Book', 'Learn web development', 15, 49.99, books_id),
        ('T-Shirt', 'Cotton t-shirt', 25, 19.99, clothing_id);
END $$;
