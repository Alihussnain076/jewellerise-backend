const express = require('express');
const Product = require('../models/Product');
const multer = require('multer');
const path = require('path');
const router = express.Router();

// Multer setup for image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// GET all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ✅ POST add product - YEH ROUTE IMPORTANT HAI!
router.post('/add', upload.single('image'), async (req, res) => {
  console.log('📥 Add product request received');
  
  try {
    let imageUrl = '';
    if (req.file) {
      imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    }
    
    const product = new Product({
      name: req.body.name,
      price: Number(req.body.price),
      category: req.body.category,
      type: req.body.type,
      imageUrl: imageUrl,
      description: req.body.description
    });
    
    await product.save();
    console.log('✅ Product saved:', product.name);
    res.status(201).json({ success: true, product });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE product
router.delete('/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Seed products
router.get('/seed', async (req, res) => {
  const products = [
    { name: "Diamond Ring", price: 2999, category: "jewellery", type: "ring", imageUrl: "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=500", description: "Exquisite diamond ring" },
    { name: "Wooden Table", price: 899, category: "furniture", type: "table", imageUrl: "https://images.unsplash.com/photo-1577140917170-285929fb55b7?w=500", description: "Handcrafted oak table" }
  ];
  await Product.insertMany(products);
  res.json({ message: 'Products seeded!' });
});

module.exports = router;