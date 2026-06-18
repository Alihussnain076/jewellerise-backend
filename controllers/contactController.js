const Contact = require('../models/Contact');
const { sendEmail } = require('../config/email');

const submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    
    console.log('📝 Saving contact to database...');
    
    // Save to database
    const contact = new Contact({ name, email, subject, message });
    await contact.save();
    
    console.log('✅ Contact saved to database');
    
    // 📧 Send email to YOU (admin)
    const adminEmailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; background: #FFF8EC;">
        <h1 style="color: #546B41;">✨ New Contact Form Message</h1>
        <hr>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <div style="background: white; padding: 15px; border-radius: 8px;">
          ${message}
        </div>
        <hr>
        <p style="color: #666;">Sent from Jewellerise Website</p>
      </div>
    `;
    
    console.log('📧 Sending email to admin...');
    await sendEmail(
      'alishergehlan1@gmail.com',  // YOUR email
      `📧 New Message: ${subject}`,
      adminEmailHtml
    );
    
    // Send auto-reply to customer
    const customerEmailHtml = `
      <div style="font-family: Arial; max-width: 500px; padding: 20px;">
        <h1 style="color: #546B41;">Thank You for Contacting Jewellerise!</h1>
        <p>Dear ${name},</p>
        <p>We have received your message and will get back to you within 24 hours.</p>
        <p><strong>Your message:</strong> ${message}</p>
        <br>
        <p>Best regards,</p>
        <p><strong>Jewellerise Team</strong></p>
      </div>
    `;
    
    await sendEmail(email, 'Thank You for Contacting Jewellerise', customerEmailHtml);
    
    res.status(201).json({ 
      success: true, 
      message: 'Message sent! We will contact you soon.' 
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { submitContact };