const express = require('express');
const path = require('path');
const session = require('express-session');
const connectDb = require('./config/db');

// Route Files
const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const vendorRoutes = require('./routes/vendorRoutes');

const app = express();

// Connect to Database
connectDb();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: "my-secret-key", // change to any random string
    resave: false,
    saveUninitialized: false
}));

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/auth', authRoutes);
app.use('/customer', customerRoutes);
app.use('/vendor', vendorRoutes);


// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

// Start Server
const PORT = 9000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/auth`);
});
