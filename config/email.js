const nodemailer = require('nodemailer');

// Hardcoded credentials (temporary fix)
const EMAIL = 'alishergehlan1@gmail.com';
const PASSWORD = 'skik gtkv rswp mdtk';

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: EMAIL,
    pass: PASSWORD
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Send email function
const sendEmail = async (to, subject, htmlContent) => {
  try {
    const mailOptions = {
      from: `"Jewellerise" <${EMAIL}>`,
      to: to,
      subject: subject,
      html: htmlContent
    };
    
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent!');
    return true;
  } catch (error) {
    console.log('❌ Error:', error.message);
    return false;
  }
};

// Test function
const testEmail = async () => {
  console.log('📧 Testing email...');
  const result = await sendEmail(
    'alishergehlan1@gmail.com',
    'Test Email',
    '<h1>Success!</h1><p>Your email is working!</p>'
  );
  if (result) {
    console.log('🎉 Email sent! Check your Gmail!');
  }
};

// Test automatically when file loads
testEmail();

module.exports = { sendEmail };