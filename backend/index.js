
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db.js');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000'],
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

// Serve frontend in production
if (process.env.NODE_ENV === 'production') {

  app.use(express.static(path.join(__dirname, '../frontend/build')));

  // Handle unknown API routes
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({
        message: 'API route not found'
      });
    }

    // Serve React frontend
    res.sendFile(
      path.resolve(__dirname, '../frontend/build/index.html')
    );
  });

} else {

  app.get('/', (req, res) => {
    res.send('ShopNest API is running in Development mode...');
  });

}

const PORT = process.env.PORT || 5055;

connectDB()
  .then(() => {
    const server = app.listen(PORT, '127.0.0.1', () => {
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