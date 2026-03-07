const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const csurf = require('@dr.pogodin/csurf');
const helmet = require('helmet');

const userRoutes = require("./routes/user");
const productRoutes = require("./routes/product");
const cartRoutes = require("./routes/cart");
const orderRoutes = require("./routes/order");

require('dotenv').config();

// snyk:ignore:javascript.express.security.audit.express-check-csurf-middleware-usage
const app = express(); // nosemgrep: javascript.express.security.audit.express-check-csurf-middleware-usage

// MongoDB connection
mongoose.connect(process.env.MONGODB_STRING);

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => console.log('Now connected to MongoDB Atlas'));

// --- MIDDLEWARE ---

// 1. Security Headers (Fixes Snyk: X-Powered-By Header)
app.disable('x-powered-by'); 
app.use(helmet());

// 2. Body & Cookie Parsing
app.use(express.json());
app.use(cookieParser()); // Required before CSRF

// 3. CORS Configuration
const corsOptions = {
    origin: ["http://localhost:8000"],
    credentials: true,
    optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// 4. CSRF Protection (Fixes Semgrep/Snyk: CSRF Middleware)
const csrfProtection = csurf({ cookie: true });

// Route to provide the token to your frontend
app.get("/csrf-token", csrfProtection, (req, res) => {
    res.json({ csrfToken: req.csrfToken() });
});

// Apply CSRF protection globally to all routes below this line
app.use(csrfProtection);

// --- ROUTES ---

app.use("/users", userRoutes);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);

// --- ERROR HANDLING ---

// Custom handler for CSRF errors to send JSON instead of HTML
app.use((err, req, res, next) => {
    if (err.code === 'EBADCSRFTOKEN') {
        return res.status(403).json({
            message: "Invalid or missing CSRF token. Request blocked for security."
        });
    }
    next(err);
});

// Start server
if (require.main === module) {
    const PORT = process.env.PORT || 4000;

    app.listen(PORT, () => {
        console.log(`API is now online on port ${PORT}`);
    });
}

module.exports = { app, mongoose };