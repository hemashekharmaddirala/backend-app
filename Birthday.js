const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const twilio = require('twilio');
const cron = require('node-cron');
require('dotenv').config();
const app = express();
app.use(express.json());
mongoose.connect('mongodb+srv://Maddirala:abcd123@cluster0.bvk8aa0.mongodb.net/Maddirala')
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));
  //FRIEND BIRTHDAY DETAILS
const BirthdaySchema = new mongoose.Schema({
  name: { type: String, required: true },
  date: { type: String, required: true }, 
  email: { type: String },
  phone: { type: String },
  notificationType: { type: String, enum: ['email', 'sms', 'facebook'], required: true },
});

const Birthday = mongoose.model('Birthday', BirthdaySchema);
const accountSid = process.env.TWILIO_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = twilio(accountSid, authToken);

const sendSMS = (phone, message) => {
  client.messages
    .create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    })
    .then((message) => console.log(`SMS sent: ${message.sid}`))
    .catch((err) => console.error('SMS error:', err));
};

const sendEmail = async (email, subject, message) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.email_user,
    to: email,
    subject: subject,
    text: message,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Email sent successfully');
  } catch (error) {
    console.error('Email error:', error);
  }
};

const sendFacebookMessage = (name) => {
  console.log(`$(name)`);
};
cron.schedule('0 9 * * *', async () => {
  const today = new Date().toISOString().split('T')[0]; 
  const birthdays = await Birthday.find({ date: today });
  birthdays.forEach((birthday) => {
    const message = `Happy Birthday, ${birthday.name}! 🎉`;
    if (birthday.notificationType === 'sms' && birthday.phone) {
      sendSMS(birthday.phone, message);
    } else if (birthday.notificationType === 'email' && birthday.email) {
      sendEmail(birthday.email, 'Birthday Reminder', message);
    } else if (birthday.notificationType === 'facebook') {
      sendFacebookMessage(birthday.name);
    } 
  });
});
//CREATE THE JSON FORMAT DATA
app.post('/add-birthday', async (req, res) => {
  const { name, date, email, phone, notificationType } = req.body;

  if (!name || !date || !notificationType) {
    return res.status(200).json({ error: 'Name, date, and notification type are required' });
  }

  try {
    const newBirthday = new Birthday({ name, date, email, phone, notificationType });
    await newBirthday.save();
    res.status(200).json({ message: 'Birthday added successfully' });
  } catch (error) {
    res.status(200).json({ error: 'Failed to add birthday' });
  }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
