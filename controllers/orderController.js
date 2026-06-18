const Order = require('../models/Order');
const { sendEmail } = require('../config/email');

// Create new order
const createOrder = async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    
    // 📧 Send order confirmation email to customer
    const itemsList = order.items.map(item => `
      <tr>
        <td>${item.productId?.name || 'Product'}</td>
        <td>${item.quantity}</td>
        <td>$${item.price}</td>
        <td>$${(item.quantity * item.price).toFixed(2)}</td>
      </tr>
    `).join('');
    
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <h2 style="color: #546B41;">Order Confirmation - Jewellerise</h2>
        <p>Dear ${order.customerInfo.fullName},</p>
        <p>Thank you for your order! Your order has been confirmed.</p>
        
        <h3>Order Details:</h3>
        <p><strong>Order ID:</strong> ${order._id}</p>
        <p><strong>Order Date:</strong> ${new Date(order.orderDate).toLocaleString()}</p>
        
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr>
          </thead>
          <tbody>
            ${itemsList}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" style="text-align: right;"><strong>Total:</strong></td>
              <td><strong>$${order.total.toFixed(2)}</strong></td>
            </tr>
          </tfoot>
        </table>
        
        <h3>Shipping Address:</h3>
        <p>
          ${order.customerInfo.fullName}<br>
          ${order.customerInfo.address}<br>
          ${order.customerInfo.city}, ${order.customerInfo.zipCode}
        </p>
        
        <p>We'll notify you when your order ships.</p>
        <br>
        <p>Best regards,</p>
        <p><strong>Jewellerise Team</strong></p>
      </div>
    `;
    
    await sendEmail(
      order.customerInfo.email,
      `Order Confirmed #${order._id}`,
      emailHtml
    );
    
    // 📧 Send notification to admin
    const adminEmailHtml = `
      <div style="font-family: Arial, sans-serif;">
        <h2>New Order Received!</h2>
        <p><strong>Order ID:</strong> ${order._id}</p>
        <p><strong>Customer:</strong> ${order.customerInfo.fullName}</p>
        <p><strong>Amount:</strong> $${order.total.toFixed(2)}</p>
        <a href="http://localhost:5000/api/orders/${order._id}">View Order</a>
      </div>
    `;
    
    await sendEmail(
      'admin@jewellerise.com',
      `New Order #${order._id}`,
      adminEmailHtml
    );
    
    res.status(201).json({ 
      success: true, 
      message: 'Order placed successfully! Email sent.',
      order: order 
    });
    
  } catch (error) {
    console.error('Order error:', error);
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

module.exports = { createOrder };