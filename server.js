const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path'); // Add this
require('dotenv').config();
const orderRoutes = require('./routes/orders');

const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const contactRoutes = require('./routes/contact');
const authRoutes = require('./routes/auth').router;
const userRoutes = require('./routes/users');

const app = express();
app.use(cors());
app.use(express.json());

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // Add this

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/jewellerise')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.log('❌ MongoDB error:', err));

// Routes
app.use('/api/products', productRoutes);
// app.use('/admin')
app.use('/api/cart', cartRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});