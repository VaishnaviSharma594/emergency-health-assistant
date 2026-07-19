const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const twilio = require('twilio');
const OpenAI = require('openai');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('AI Health Assistant'));

const client = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN) : null;
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

app.post('/api/send-sms', async (req, res) => {
  try {
    if (!client) {
      return res.status(500).json({ success: false, error: 'SMS service not configured' });
    }

    const { to, message } = req.body;
    if (!to || !message) {
      return res.status(400).json({ success: false, error: 'Missing to or message' });
    }

    const toPhone = to.startsWith('+') ? to : '+91' + to.replace(/^0/, '');

    const sms = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: toPhone
    });

    res.json({
      success: true,
      messageId: sms.sid,
      status: sms.status
    });
  } catch (error) {
    console.error('Twilio error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/doctor', async (req, res) => {
  try {
    const { messages, question } = req.body;
    const userQuestion = (question || (messages && messages.length > 0 ? messages[messages.length - 1].content : '') || '').trim();
    if (!userQuestion) {
      return res.status(400).json({ success: false, error: 'Please provide a medical question or symptom to get help.' });
    }

    if (!openai) {
      return res.status(500).json({ success: false, error: 'OpenAI API key not configured. Set OPENAI_API_KEY in .env and restart server.' });
    }

    try {
      const conversation = messages?.length > 0 ? messages : [{ role: 'user', content: userQuestion }];
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are a helpful AI doctor assistant. Provide accurate, compassionate medical advice. Always remind users to consult a real doctor for serious issues. Keep responses concise and informative. Maintain conversation context.' },
          ...conversation
        ],
        max_tokens: 300
      });

      const response = completion.choices?.[0]?.message?.content?.trim();
      if (!response) {
        return res.status(500).json({ success: false, error: 'OpenAI returned empty response' });
      }
      return res.json({ success: true, response });
    } catch (openaiError) {
      console.error('OpenAI error:', openaiError);
      if (openaiError?.response?.status === 401 || openaiError?.response?.status === 403) {
        return res.status(401).json({ success: false, error: 'OpenAI API key invalid or unauthorized. Please check your key at https://platform.openai.com/account/api-keys' });
      }
      if (openaiError?.response?.status === 429 && openaiError?.code === 'insufficient_quota') {
        return res.status(429).json({ success: false, error: 'OpenAI quota exceeded. Please add billing/credits to your OpenAI account at https://platform.openai.com/account/billing' });
      }
      if (openaiError?.response?.status === 429) {
        return res.status(429).json({ success: false, error: 'OpenAI rate limit exceeded. Please wait a moment and try again.' });
      }
      return res.status(502).json({ success: false, error: 'OpenAI service unavailable. Check your API key and network.' });
    }
  } catch (error) {
    console.error('Doctor API error:', error);
    res.status(500).json({ success: false, error: 'AI service unavailable' });
  }
});

// Hospital API endpoint
app.get('/api/hospitals', async (req, res) => {
  try {
    const { lat, lng } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ success: false, error: 'Missing lat/lng' });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    // Mock hospital data (simulates Google Places API)
    const mockHospitals = [
      { name: 'Emergency Care Hospital', dist: 0.8, status: 'Emergency Ready', phone: '+91-98765-43210' },
      { name: 'City Medical Center', dist: 1.5, status: 'ICU Available', phone: '+91-98765-43211' },
      { name: 'Advanced Medical Institute', dist: 2.2, status: 'Available', phone: '+91-98765-43212' },
      { name: '24/7 Care Hospital', dist: 3.1, status: 'Emergency Ready', phone: '+91-98765-43213' }
    ];

    res.json(mockHospitals);
  } catch (error) {
    console.error('Hospital API error:', error);
    res.status(500).json({ success: false, error: 'Hospitals service unavailable' });
  }
});

// Health check endpoint for deployment monitoring
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'AI Health Assistant API' });
});

// Catch-all route to serve index1.html for SPA
app.get('*', (req, res) => {
  res.sendFile(__dirname + '/AI Health Assistant/index1.html');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`SMS API listening on ${PORT}`));