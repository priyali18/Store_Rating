# Store Rating Platform

A web application that allows users to submit ratings for stores registered on the platform. The application features role-based authentication with different functionalities for System Administrators, Normal Users, and Store Owners.

## Features

- **User Registration & Authentication**: Secure JWT-based authentication system
- **Role-Based Access Control**: Three user roles with different permissions
  - **System Administrator**: Full platform management access
  - **Normal User**: Browse stores and submit ratings (1-5 stars)
  - **Store Owner**: Manage their stores and view ratings
- **Store Management**: Store owners can add and manage their stores
- **Rating System**: Users can rate stores from 1 to 5 stars with optional reviews
- **Responsive Design**: Modern UI built with React and Bootstrap

## Technology Stack

### Backend
- Node.js with Express.js
- MySQL database
- JWT authentication
- bcryptjs for password hashing
- CORS enabled for frontend communication

### Frontend
- React 19
- React Router for navigation
- Bootstrap 5 for styling
- Axios for API calls
- Context API for state management

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MySQL database
- npm or yarn package manager

### Database Setup

1. Create a MySQL database named `store_rating_db`
2. Run the SQL schema from `backend/database/schema.sql` to create tables and insert default admin user
3. Update database credentials in `backend/server.js` if needed

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```
   
   The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```
   
   The frontend will run on `http://localhost:3000`

## Default Admin Account

After running the database schema, you can log in with the default admin account:
- **Email**: admin@store-rating.com
- **Password**: admin123

## API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login

### Stores
- `GET /api/stores` - Get all stores
- `GET /api/stores/:id` - Get store by ID
- `POST /api/stores` - Create store (Store Owner/Admin only)

### Ratings
- `POST /api/ratings` - Submit rating
- `GET /api/user/ratings` - Get user's ratings

### User Management
- `GET /api/user/stores` - Get user's stores (Store Owner/Admin)
- `GET /api/admin/users` - Get all users (Admin only)

## User Roles & Permissions

### System Administrator
- View all users and stores
- Full platform management access
- Can create stores (same as store owners)

### Store Owner
- Create and manage their own stores
- View ratings for their stores
- Cannot rate their own stores

### Normal User
- Browse all stores
- Submit ratings (1-5 stars) with optional reviews
- View their own rating history
- Cannot create stores

## Project Structure

```
store_rating/
├── backend/
│   ├── database/
│   │   └── schema.sql
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminDashboard.js
│   │   │   ├── ProtectedRoute.js
│   │   │   ├── StoreOwnerDashboard.js
│   │   │   └── UserDashboard.js
│   │   ├── contexts/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── login.js
│   │   │   └── Register.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

## Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Role-based authorization middleware
- Input validation and sanitization
- CORS configuration for secure API access

## Future Enhancements

- Store image uploads
- Advanced search and filtering
- Email notifications
- Rating analytics and reports
- Store categories and tags
- Social features (follow stores, share ratings)
- Mobile app development

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
