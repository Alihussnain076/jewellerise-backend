const express = require('express');
const { sendEmail } = require('../config/email');

const router = express.Router();

router.get('/test-email', async (req, res) => {
  const result = await sendEmail(
    'your-email@gmail.com',  // Your email
    'Test Email from Jewellerise',
    '<h1>Test Successful!</h1><p>Your email configuration is working!</p>'
  );
  
  if (result) {
    res.json({ message: 'Email sent successfully!' });
  } else {
    res.status(500).json({ message: 'Email failed' });
  }
});

module.exports = router;