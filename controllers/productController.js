const Product = require('../models/Product');

// Seed initial products
const seedProducts = async () => {
  const products = [
    {
      name: "Diamond Elegance Ring",
      price: 2999,
      category: "jewellery",
      type: "ring",
      imageUrl: "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=500",
      description: "Exquisite diamond ring with 18k gold setting"
    },
    {
      name: "Modern Oak Dining Table",
      price: 899,
      category: "furniture",
      type: "table",
      imageUrl: "https://images.unsplash.com/photo-1577140917170-285929fb55b7?w=500",
      description: "Handcrafted oak dining table with modern design"
    },
    {
      name: "Pearl Necklace Set",
      price: 1599,
      category: "jewellery",
      type: "necklace",
      imageUrl: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=500",
      description: "Authentic freshwater pearl necklace"
    },
    {
      name: "Velvet Luxury Sofa",
      price: 1299,
      category: "furniture",
      type: "sofa",
      imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500",
      description: "Premium velvet sofa with gold legs"
    },
    {
      name: "Gold Hoop Earrings",
      price: 499,
      category: "jewellery",
      type: "earrings",
      imageUrl: "https://images.unsplash.com/photo-1635767798638-3e25273a8232?w=500",
      description: "Classic 14k gold hoop earrings"
    },
    {
      name: "Minimalist Bookshelf",
      price: 399,
      category: "furniture",
      type: "shelving",
      imageUrl: "https://images.unsplash.com/photo-1594620302200-9a762244a156?w=500",
      description: "Modern wooden bookshelf for any room"
    },
    {
      name: "Sapphire Pendant",
      price: 899,
      category: "jewellery",
      type: "pendant",
      imageUrl: "https://images.unsplash.com/photo-1589674781759-c21c37956a44?w=500",
      description: "Blue sapphire pendant on silver chain"
    },
    {
      name: "Marble Coffee Table",
      price: 649,
      category: "furniture",
      type: "table",
      imageUrl: "https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=500",
      description: "Elegant marble top coffee table"
    }
  ];

  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(products);
    console.log('Products seeded successfully');
  }
};

// Get all products
const getProducts = async (req, res) => {
  try {
    const { category, type, minPrice, maxPrice, search } = req.query;
    let query = {};

    if (category && category !== 'all') query.category = category;
    if (type && type !== 'all') query.type = type;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseInt(minPrice);
      if (maxPrice) query.price.$lte = parseInt(maxPrice);
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const products = await Product.find(query);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single product
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProducts, getProductById, seedProducts };