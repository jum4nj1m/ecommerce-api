const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const csrf = require('@dr.pogodin/csurf');

const userRoutes = require("./routes/user");
const productRoutes = require("./routes/product");
const cartRoutes = require("./routes/cart");
const orderRoutes = require("./routes/order"); // added

require('dotenv').config();

const app = express();


// MongoDB connection
mongoose.connect(process.env.MONGODB_STRING);

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => console.log('Now connected to MongoDB Atlas'));

// Middleware
app.use(express.json());
app.use(cookieParser()); // Required for csurf to store/read the secret

const corsOptions = {
    origin: ["http://localhost:8000"],
    credentials: true,
    optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

const csrfProtection = csrf({ cookie: true });

// EVERY route below this line now requires a CSRF token
app.use(csrfProtection);

// This endpoint lets your frontend (React/Vue/etc.) fetch a fresh token
app.get("/csrf-token", csrfProtection, (req, res) => {
    res.json({ csrfToken: req.csrfToken() });
});

// Routes
app.use("/users", userRoutes);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes); // added

// Start server
if (require.main === module) {
    const PORT = process.env.PORT || 4000;

    app.listen(PORT, () => {
        console.log(`API is now online on port ${PORT}`);
    });
}

// Add this just before module.exports
app.use((err, req, res, next) => {
    if (err.code === 'EBADCSRFTOKEN') {
        return res.status(403).json({
            message: "Form tampered with or session expired (CSRF Error)"
        });
    }
    next(err);
});

module.exports = { app, mongoose };