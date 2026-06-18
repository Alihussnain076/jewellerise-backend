const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const contactRoutes = require('./routes/contact');
const orderRoutes = require('./routes/orders');
const authRoutes = require('./routes/auth').router;

const app = express();
app.use(cors());
app.use(express.json());

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ========== ROOT ROUTE - FIXES "Cannot GET /" ==========
app.get('/', (req, res) => {
  res.json({
    message: '✨ Jewellerise API is running!',
    status: 'success',
    timestamp: new Date().toISOString(),
    endpoints: {
      products: '/api/products',
      cart: '/api/cart',
      contact: '/api/contact',
      orders: '/api/orders',
      auth: '/api/auth'
    }
  });
});

// ========== MongoDB Connection ==========
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jewellerise')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.log('❌ MongoDB error:', err));

// ========== Routes ==========
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/auth', authRoutes);

// ========== 404 Handler ==========
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`
  });
});

// ========== Global Error Handler ==========
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ========== Vercel Export ==========
module.exports = app;

// ========== Local Development ==========
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}
