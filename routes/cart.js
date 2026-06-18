const express = require('express');
const { getCartItems, addToCart, updateCartItem, removeFromCart } = require('../controllers/cartController');
const Cart = require('../models/Cart');  // ← YEH LINE ADD KARO (missing thi)

const router = express.Router();

router.get('/', getCartItems);
router.post('/', addToCart);
router.put('/:id', updateCartItem);
router.delete('/:id', removeFromCart);
router.delete('/clear', async (req, res) => {
  try {
    const sessionId = req.headers['session-id'];
    await Cart.deleteMany({ sessionId });
    res.json({ message: 'Cart cleared successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});



module.exports = router;