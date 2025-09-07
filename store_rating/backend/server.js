import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());

// JWT Secret (in production, use environment variable)
const JWT_SECRET = "your-secret-key-change-in-production";

// Database connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "store_rating_db"
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
};

// Role-based authorization middleware
const authorizeRole = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Insufficient permissions' });
        }
        next();
    };
};

// Routes

// Health check
app.get("/", (req, res) => {
    res.json({ message: "Store Rating API is running!" });
});

// User Registration
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password, firstName, lastName, role = 'user' } = req.body;
        
        // Validate input
        if (!username || !email || !password || !firstName || !lastName) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check if user already exists
        const [existingUsers] = await db.execute(
            'SELECT id FROM users WHERE email = ? OR username = ?',
            [email, username]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert new user
        const [result] = await db.execute(
            'INSERT INTO users (username, email, password, role, first_name, last_name) VALUES (?, ?, ?, ?, ?, ?)',
            [username, email, hashedPassword, role, firstName, lastName]
        );

        res.status(201).json({ 
            message: 'User registered successfully',
            userId: result.insertId 
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// User Login
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        // Find user by email
        const [users] = await db.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = users[0];

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { 
                userId: user.id, 
                email: user.email, 
                role: user.role,
                username: user.username 
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                firstName: user.first_name,
                lastName: user.last_name
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Get all stores
app.get('/api/stores', async (req, res) => {
    try {
        const [stores] = await db.execute(`
            SELECT s.*, u.username as owner_name,
                   AVG(r.rating) as average_rating,
                   COUNT(r.id) as total_ratings
            FROM stores s
            LEFT JOIN users u ON s.owner_id = u.id
            LEFT JOIN ratings r ON s.id = r.store_id
            GROUP BY s.id
            ORDER BY s.created_at DESC
        `);
        res.json(stores);
    } catch (error) {
        console.error('Error fetching stores:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Get store by ID
app.get('/api/stores/:id', async (req, res) => {
    try {
        const storeId = req.params.id;
        const [stores] = await db.execute(`
            SELECT s.*, u.username as owner_name,
                   AVG(r.rating) as average_rating,
                   COUNT(r.id) as total_ratings
            FROM stores s
            LEFT JOIN users u ON s.owner_id = u.id
            LEFT JOIN ratings r ON s.id = r.store_id
            WHERE s.id = ?
            GROUP BY s.id
        `, [storeId]);

        if (stores.length === 0) {
            return res.status(404).json({ message: 'Store not found' });
        }

        // Get ratings for this store
        const [ratings] = await db.execute(`
            SELECT r.*, u.username, u.first_name, u.last_name
            FROM ratings r
            JOIN users u ON r.user_id = u.id
            WHERE r.store_id = ?
            ORDER BY r.created_at DESC
        `, [storeId]);

        res.json({
            ...stores[0],
            ratings
        });
    } catch (error) {
        console.error('Error fetching store:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Create store (Store Owner only)
app.post('/api/stores', authenticateToken, authorizeRole(['store_owner', 'admin']), async (req, res) => {
    try {
        const { name, description, address, phone, email, website } = req.body;
        
        if (!name || !address) {
            return res.status(400).json({ message: 'Name and address are required' });
        }

        const [result] = await db.execute(
            'INSERT INTO stores (name, description, address, phone, email, website, owner_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, description, address, phone, email, website, req.user.userId]
        );

        res.status(201).json({ 
            message: 'Store created successfully',
            storeId: result.insertId 
        });
    } catch (error) {
        console.error('Error creating store:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Submit rating
app.post('/api/ratings', authenticateToken, async (req, res) => {
    try {
        const { storeId, rating, review } = req.body;
        
        if (!storeId || !rating || rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Valid store ID and rating (1-5) are required' });
        }

        // Check if user already rated this store
        const [existingRatings] = await db.execute(
            'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
            [req.user.userId, storeId]
        );

        if (existingRatings.length > 0) {
            // Update existing rating
            await db.execute(
                'UPDATE ratings SET rating = ?, review = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND store_id = ?',
                [rating, review, req.user.userId, storeId]
            );
            res.json({ message: 'Rating updated successfully' });
        } else {
            // Create new rating
            await db.execute(
                'INSERT INTO ratings (user_id, store_id, rating, review) VALUES (?, ?, ?, ?)',
                [req.user.userId, storeId, rating, review]
            );
            res.status(201).json({ message: 'Rating submitted successfully' });
        }
    } catch (error) {
        console.error('Error submitting rating:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Get user's ratings
app.get('/api/user/ratings', authenticateToken, async (req, res) => {
    try {
        const [ratings] = await db.execute(`
            SELECT r.*, s.name as store_name
            FROM ratings r
            JOIN stores s ON r.store_id = s.id
            WHERE r.user_id = ?
            ORDER BY r.created_at DESC
        `, [req.user.userId]);
        res.json(ratings);
    } catch (error) {
        console.error('Error fetching user ratings:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Get stores owned by user (Store Owner)
app.get('/api/user/stores', authenticateToken, authorizeRole(['store_owner', 'admin']), async (req, res) => {
    try {
        const [stores] = await db.execute(`
            SELECT s.*, AVG(r.rating) as average_rating, COUNT(r.id) as total_ratings
            FROM stores s
            LEFT JOIN ratings r ON s.id = r.store_id
            WHERE s.owner_id = ?
            GROUP BY s.id
            ORDER BY s.created_at DESC
        `, [req.user.userId]);
        res.json(stores);
    } catch (error) {
        console.error('Error fetching user stores:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Admin routes
app.get('/api/admin/users', authenticateToken, authorizeRole(['admin']), async (req, res) => {
    try {
        const [users] = await db.execute(
            'SELECT id, username, email, role, first_name, last_name, created_at FROM users ORDER BY created_at DESC'
        );
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
});
