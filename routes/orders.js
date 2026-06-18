const express = require('express');
const Order = require('../models/Order');
const { sendEmail } = require('../config/email');
const router = express.Router();

// Create new order
router.post('/', async (req, res) => {
  try {
    console.log('📦 Received order:', req.body);
    
    const order = new Order(req.body);
    await order.save();
    console.log('✅ Order saved to database');
    
    // Send email to admin
    const adminEmailHtml = `
      <div style="font-family: Arial; padding: 20px;">
        <h1 style="color: #546B41;">✨ New Order Received!</h1>
        <p><strong>Order ID:</strong> ${order._id}</p>
        <p><strong>Customer:</strong> ${order.customerInfo.fullName}</p>
        <p><strong>Email:</strong> ${order.customerInfo.email}</p>
        <p><strong>Total:</strong> $${order.total}</p>
        <p><strong>Items:</strong> ${order.items.length}</p>
        <hr>
        <h3>Items:</h3>
        ${order.items.map(item => `<p>${item.name} x ${item.quantity} = $${item.price * item.quantity}</p>`).join('')}
      </div>
    `;
    
    await sendEmail(
      'alishergehlan1@gmail.com',
      `🛍️ New Order #${order._id}`,
      adminEmailHtml
    );
    
    // Send confirmation to customer
    const customerEmailHtml = `
      <div style="font-family: Arial; padding: 20px;">
        <h1 style="color: #546B41;">Thank You for Your Order!</h1>
        <p>Dear ${order.customerInfo.fullName},</p>
        <p>Your order has been confirmed.</p>
        <p><strong>Order ID:</strong> ${order._id}</p>
        <p><strong>Total:</strong> $${order.total}</p>
        <p>We will notify you when your order ships.</p>
        <br>
        <p>Best regards,<br>Jewellerise Team</p>
      </div>
    `;
    
    await sendEmail(
      order.customerInfo.email,
      'Order Confirmed - Jewellerise',
      customerEmailHtml
    );
    
    res.status(201).json({ success: true, message: 'Order placed!', order });
    
  } catch (error) {
    console.error('❌ Order error:', error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// Get all orders
router.get('/', async (req, res) => {
  const orders = await Order.find().sort({ orderDate: -1 });
  res.json(orders);
});

module.exports = router;