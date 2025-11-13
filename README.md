# Inventory Management System (IMS)

A modern, full-stack inventory management system built with React.js, Node.js, Express.js, and MongoDB. This system provides comprehensive inventory tracking, stock management, supplier management, and detailed reporting capabilities.

## Features

### Frontend Features
- **Dashboard**: Overview of stock levels, low stock alerts, and key metrics
- **Product Management**: Add, edit, delete, and search products with filtering
- **Category Management**: Organize products into categories
- **Supplier Management**: Manage supplier information and relationships
- **Stock Updates**: Track stock movements with detailed logs
- **Reports & Analytics**: Charts for stock trends, category performance, and supplier analytics
- **Responsive Design**: Works seamlessly on mobile and desktop devices
- **Real-time Notifications**: Live updates for stock alerts

### Backend Features
- **RESTful APIs**: Complete CRUD operations for all entities
- **Authentication**: JWT-based authentication with role-based access (Admin/Staff)
- **Stock Management**: Automated low stock alerts and audit trails
- **Search & Filtering**: Advanced query capabilities
- **Data Validation**: Comprehensive input validation and error handling
- **Security**: Rate limiting, CORS, and secure headers

### Database Features
- **MongoDB**: NoSQL database with proper schema design
- **Relationships**: Well-defined relationships between entities
- **Indexing**: Optimized queries with proper indexing
- **Data Integrity**: Validation and constraints

## Tech Stack

### Frontend
- React.js 19
- Tailwind CSS 4
- React Router DOM
- Axios for API calls
- Chart.js & React-Chartjs-2 for analytics
- React Toastify for notifications
- Socket.io-client for real-time updates

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- Socket.io for real-time features
- Express Validator for input validation

### Database
- MongoDB
- Collections: Users, Products, Categories, Suppliers, StockLogs, Units

## Project Structure

```
inventory-management-system/
├── backend/
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Category.js
│   │   ├── Supplier.js
│   │   ├── StockLog.js
│   │   └── Unit.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── categories.js
│   │   ├── suppliers.js
│   │   ├── stock.js
│   │   └── reports.js
│   ├── package.json
│   ├── server.js
│   ├── seed.js
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx
│   │   ├── contexts/
│   │   │   ├── AuthContext.jsx
│   │   │   └── SocketContext.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── ProductManagement.jsx
│   │   │   ├── Categories.jsx
│   │   │   ├── Suppliers.jsx
│   │   │   ├── StockUpdates.jsx
│   │   │   ├── Reports.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   - Copy `.env.example` to `.env`
   - Update the following variables:
     ```env
     MONGO_URI=mongodb://localhost:27017/inventory_management
     JWT_SECRET=your_super_secret_jwt_key_here
     JWT_EXPIRE=30d
     FRONTEND_URL=http://localhost:5173
     PORT=5000
     NODE_ENV=development
     ```

4. **Seed the database:**
   ```bash
   npm run seed
   ```

5. **Start the backend server:**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

## Usage

### Default Login Credentials

After seeding the database, you can login with these credentials:

- **Admin User:**
  - Email: `admin@ims.com`
  - Password: `admin123`

- **Staff User:**
  - Email: `staff@ims.com`
  - Password: `staff123`

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile

#### Products
- `GET /api/products` - Get all products (with search/filter)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

#### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get single category
- `POST /api/categories` - Create new category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category
- `PATCH /api/categories/:id/toggle` - Toggle category active status

#### Suppliers
- `GET /api/suppliers` - Get all suppliers
- `GET /api/suppliers/:id` - Get single supplier
- `POST /api/suppliers` - Create new supplier
- `PUT /api/suppliers/:id` - Update supplier
- `DELETE /api/suppliers/:id` - Delete supplier

#### Stock Management
- `POST /api/stock/update` - Update product stock
- `GET /api/stock/logs` - Get stock movement logs
- `GET /api/stock/low-stock` - Get low stock products
- `GET /api/stock/summary` - Get stock summary

#### Reports
- `GET /api/reports/inventory-summary` - Inventory summary report
- `GET /api/reports/stock-movement` - Stock movement report
- `GET /api/reports/low-stock` - Low stock report
- `GET /api/reports/supplier-performance` - Supplier performance report
- `GET /api/reports/category-performance` - Category performance report

## Key Features Explained

### Dashboard
- **Stock Overview**: Total products, value, low stock alerts
- **Real-time Alerts**: Low stock notifications
- **Visual Analytics**: Charts showing stock distribution and trends

### Product Management
- **CRUD Operations**: Full create, read, update, delete functionality
- **Search & Filter**: Find products by name, category, or supplier
- **Stock Tracking**: Monitor quantity, minimum levels, and pricing

### Stock Updates
- **Movement Tracking**: Log all stock in/out/adjustment operations
- **Audit Trail**: Complete history of stock changes
- **Automated Alerts**: Notifications when stock goes below minimum

### Reports & Analytics
- **Inventory Summary**: Overall stock health and value
- **Stock Movement**: Historical trends and patterns
- **Supplier Performance**: Analysis of supplier relationships
- **Category Performance**: Product category analytics
- **Export Functionality**: CSV export for reports

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Access**: Admin and Staff user roles
- **Password Hashing**: bcryptjs for secure password storage
- **Rate Limiting**: Protection against brute force attacks
- **Input Validation**: Comprehensive validation using express-validator
- **CORS Protection**: Configured CORS policies
- **Security Headers**: Helmet.js for security headers

## Development

### Running Tests
```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test
```

### Building for Production
```bash
# Backend
cd backend && npm run build

# Frontend
cd frontend && npm run build
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.

## Support

For support, email support@inventory-management.com or create an issue in the repository.

---

**Note**: This is a comprehensive inventory management system designed for small to medium businesses. It provides all essential features for managing inventory, suppliers, and generating insightful reports.

