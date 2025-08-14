# Inventory Management System

A simple web application for managing categories and items in an inventory system, built with Node.js, Express, and PostgreSQL.

## Features

- **Category Management**: Create, view, edit, and delete categories
- **Item Management**: Create, view, edit, and delete items within categories
- **Relationships**: Items belong to categories (1-to-many relationship)
- **Admin Protection**: Basic password protection for destructive operations
- **Input Validation**: Form validation for all inputs
- **Responsive Design**: Bootstrap-based responsive UI
- **Dashboard**: Overview of categories and items with statistics

## Tech Stack

- **Backend**: Node.js with Express.js
- **Database**: PostgreSQL
- **Template Engine**: EJS
- **Styling**: Bootstrap 5
- **Icons**: Font Awesome
- **Validation**: express-validator

## Prerequisites

Before running this application, make sure you have:

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

## Setup Instructions

### 1. Clone or Download the Project

\`\`\`bash
# If using git
git clone <repository-url>
cd inventory-management

# Or download and extract the ZIP file
\`\`\`

### 2. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 3. Set Up PostgreSQL Database

1. **Install PostgreSQL** (if not already installed):
   - **Windows**: Download from https://www.postgresql.org/download/windows/
   - **macOS**: `brew install postgresql` or download from the website
   - **Linux**: `sudo apt-get install postgresql postgresql-contrib`

2. **Start PostgreSQL service**:
   - **Windows**: Use pgAdmin or start from Services
   - **macOS**: `brew services start postgresql`
   - **Linux**: `sudo systemctl start postgresql`

3. **Create database and user**:
   \`\`\`bash
   # Connect to PostgreSQL as superuser
   sudo -u postgres psql
   
   # Or on Windows, use pgAdmin or:
   psql -U postgres
   
   # Create database
   CREATE DATABASE inventory_db;
   
   # Create user (optional, you can use postgres user)
   CREATE USER inventory_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE inventory_db TO inventory_user;
   
   # Exit
   \q
   \`\`\`

### 4. Configure Environment Variables

1. **Copy the example environment file**:
   \`\`\`bash
   cp .env.example .env
   \`\`\`

2. **Edit the `.env` file** with your database credentials:
   \`\`\`env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=inventory_db
   DB_USER=postgres
   DB_PASSWORD=your_postgres_password
   
   # Admin Configuration
   ADMIN_PASSWORD=admin123
   
   # Server Configuration
   PORT=3000
   \`\`\`

### 5. Set Up Database Tables

Run the database setup script:

\`\`\`bash
npm run setup-db
\`\`\`

This will create the necessary tables and insert sample data.

### 6. Start the Application

\`\`\`bash
# Development mode (with auto-restart)
npm run dev

# Or production mode
npm start
\`\`\`

The application will be available at: http://localhost:3000

## Usage

### Basic Operations

1. **View Dashboard**: Go to http://localhost:3000 to see all categories
2. **Create Category**: Click "New Category" and fill out the form
3. **View Category Items**: Click on any category to see its items
4. **Add Items**: Click "Add Item" within a category or use "New Item" from the main menu
5. **Edit/Delete**: Use the action buttons (requires admin password)

### Admin Operations

For edit and delete operations, you'll need to provide the admin password. The default password is `admin123` (as set in your `.env` file).

You can either:
- Add `?admin=admin123` to the URL
- Use the admin login form when prompted

### Sample Data

The setup script includes sample data:
- **Electronics** category with Laptop and Smartphone
- **Books** category with Programming Book
- **Clothing** category with T-Shirt

## Project Structure

\`\`\`
inventory-management/
├── config/
│   └── database.js          # Database connection
├── middleware/
│   └── auth.js              # Admin authentication
├── routes/
│   ├── categories.js        # Category routes
│   ├── items.js            # Item routes
│   └── admin.js            # Admin routes
├── scripts/
│   ├── setup-database.sql   # Database schema
│   └── setup-database.js    # Setup script
├── views/
│   ├── categories/         # Category templates
│   ├── items/             # Item templates
│   ├── admin/             # Admin templates
│   ├── layout.ejs         # Main layout
│   ├── index.ejs          # Dashboard
│   └── error.ejs          # Error page
├── public/
│   └── styles.css         # Custom styles
├── .env.example           # Environment template
├── server.js             # Main application
├── package.json          # Dependencies
└── README.md            # This file
\`\`\`

## API Endpoints

### Categories
- `GET /` - Dashboard
- `GET /categories` - List all categories
- `GET /categories/new` - Create category form
- `POST /categories` - Create category
- `GET /categories/:id` - View category items
- `GET /categories/:id/edit` - Edit category form (admin)
- `PUT /categories/:id` - Update category (admin)
- `DELETE /categories/:id` - Delete category (admin)

### Items
- `GET /items` - List all items
- `GET /items/new` - Create item form
- `POST /items` - Create item
- `GET /items/:id/edit` - Edit item form (admin)
- `PUT /items/:id` - Update item (admin)
- `DELETE /items/:id` - Delete item (admin)

## Troubleshooting

### Database Connection Issues
1. Ensure PostgreSQL is running
2. Check your `.env` file credentials
3. Verify the database exists: `psql -U postgres -l`

### Permission Errors
1. Make sure your database user has proper permissions
2. Check if the database and tables exist

### Port Already in Use
Change the PORT in your `.env` file to a different number (e.g., 3001)

### Admin Access Issues
1. Check the ADMIN_PASSWORD in your `.env` file
2. Use the correct password in URLs or forms

## Customization

### Changing Admin Password
Edit the `ADMIN_PASSWORD` in your `.env` file.

### Adding New Fields
1. Update database schema in `scripts/setup-database.sql`
2. Modify the forms in `views/` directory
3. Update validation in route files

### Styling
Edit `public/styles.css` or modify the Bootstrap classes in the EJS templates.

## Security Notes

⚠️ **Important**: This is a basic implementation for learning purposes. For production use:

1. Implement proper session management
2. Use bcrypt for password hashing
3. Add CSRF protection
4. Implement proper authentication middleware
5. Use environment variables for all sensitive data
6. Add rate limiting
7. Sanitize all inputs

## License

This project is open source and available under the MIT License.
