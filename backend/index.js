
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db.js');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000',
    process.env.FRONTEND_URL
  ].filter(Boolean),
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/payment', require('./routes/paymentRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes.js'));

// Serve frontend in production only if build exists
if (process.env.NODE_ENV === 'production') {

  const frontendPath = path.join(__dirname, '../frontend/build');

  app.use(express.static(frontendPath));

  // Root route
  app.get('/', (req, res) => {
    res.json({
      message: 'ShopNest API is running successfully'
    });
  });

  // Handle unknown API routes
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({
        message: 'API route not found'
      });
    }

    // Frontend is deployed separately
    return res.status(404).json({
      message: 'Frontend is deployed separately'
    });
  });

} else {

  app.get('/', (req, res) => {
    res.send('ShopNest API is running in Development mode...');
  });

}

// Server and Database Connection
const PORT = process.env.PORT || 5055;

connectDB()
  .then(() => {

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log('ShopNest running at:', server.address());
    });

    server.on('error', (error) => {
      console.error('Server error:', error);
    });

  })
  .catch((error) => {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  });
