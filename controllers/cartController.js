const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Get cart items
const getCartItems = async (req, res) => {
  try {
    const sessionId = req.headers['session-id'];
    if (!sessionId) {
      return res.json([]);
    }

    const cartItems = await Cart.find({ sessionId }).populate('productId');
    res.json(cartItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add to cart
const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const sessionId = req.headers['session-id'];

    if (!sessionId) {
      return res.status(400).json({ message: 'Session ID required' });
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if item already in cart
    let cartItem = await Cart.findOne({ sessionId, productId });
    
    if (cartItem) {
      cartItem.quantity += quantity || 1;
      await cartItem.save();
    } else {
      cartItem = new Cart({
        productId,
        quantity: quantity || 1,
        sessionId
      });
      await cartItem.save();
    }

    const updatedCart = await Cart.find({ sessionId }).populate('productId');
    res.status(201).json(updatedCart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update cart item quantity
const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const cartItem = await Cart.findById(req.params.id);
    
    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    cartItem.quantity = quantity;
    await cartItem.save();
    
    const sessionId = req.headers['session-id'];
    const updatedCart = await Cart.find({ sessionId }).populate('productId');
    res.json(updatedCart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Remove from cart
const removeFromCart = async (req, res) => {
  try {
    const cartItem = await Cart.findById(req.params.id);
    
    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    await cartItem.deleteOne();
    
    const sessionId = req.headers['session-id'];
    const updatedCart = await Cart.find({ sessionId }).populate('productId');
    res.json(updatedCart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCartItems, addToCart, updateCartItem, removeFromCart };