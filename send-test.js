const nodemailer = require('nodemailer');

const EMAIL = 'alishergehlan1@gmail.com';
const PASSWORD = 'skik gtkv rswp mdtk';

async function sendMail() {
  console.log('📧 Attempting to send email...');
  console.log('From:', EMAIL);
  console.log('To:', EMAIL);
  
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: EMAIL,
      pass: PASSWORD
    }
  });
  
  try {
    const info = await transporter.sendMail({
      from: `"Jewellerise" <${EMAIL}>`,
      to: EMAIL,
      subject: 'Test Email',
      text: 'If you see this, email is working!'
    });
    
    console.log('✅ SUCCESS! Email sent!');
    console.log('📱 Check your mobile Gmail NOW!');
  } catch (error) {
    console.log('❌ FAILED:', error.message);
    console.log('\n💡 Solution:');
    console.log('1. Go to: https://myaccount.google.com/apppasswords');
    console.log('2. Generate NEW password');
    console.log('3. Update this file with new password');
  }
}

sendMail();