
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

const app = express();

app.set('trust proxy', 1);

const PORT = Number(process.env.PORT) || 5000;

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.disable('x-powered-by');

app.use(helmet());

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
      return callback(null, true);
    }

    return callback(new Error('Origin is not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json({ limit: '20kb' }));

// Rate limiting
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message: 'Too many messages sent. Please try again after 15 minutes.'
  }
});

// Helpers
const clean = (value) =>
  typeof value === 'string' ? value.trim() : '';

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'portfolio-contact-api'
  });
});

// Contact form
app.post('/api/contact', contactLimiter, async (req, res) => {
  const name = clean(req.body?.name);
  const email = clean(req.body?.email).toLowerCase();
  const subject = clean(req.body?.subject);
  const message = clean(req.body?.message);

  // Required fields
  if (!name || !email || !subject || !message) {
    return res.status(400).json({
      message: 'Please fill in all fields.'
    });
  }

  // Field length validation
  if (
    name.length > 100 ||
    subject.length > 150 ||
    message.length > 5000 ||
    email.length > 254
  ) {
    return res.status(400).json({
      message: 'One or more fields exceed the allowed length.'
    });
  }

  // Email validation
  if (!emailPattern.test(email)) {
    return res.status(400).json({
      message: 'Please enter a valid email address.'
    });
  }

  // Resend configuration
  const {
    RESEND_API_KEY,
    RESEND_FROM,
    CONTACT_TO
  } = process.env;

  if (!RESEND_API_KEY || !RESEND_FROM || !CONTACT_TO) {
    console.error(
      'Email configuration incomplete. Check RESEND_API_KEY, RESEND_FROM and CONTACT_TO.'
    );

    return res.status(503).json({
      message: 'Contact service is not configured. Please try again later.'
    });
  }

  try {
    const emailPayload = {
      from: RESEND_FROM,
      to: [CONTACT_TO],
      reply_to: email,
      subject: `Portfolio enquiry: ${subject}`,
      text: [
        'New portfolio contact message',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        `Subject: ${subject}`,
        '',
        'Message:',
        message
      ].join('\n'),
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#222;max-width:650px">
          <h2>New portfolio enquiry</h2>

          <p><strong>Name:</strong> ${escapeHtml(name)}</p>

          <p><strong>Email:</strong> ${escapeHtml(email)}</p>

          <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>

          <hr />

          <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
        </div>
      `
    };

    // Send email through Resend API
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(emailPayload),
      signal: AbortSignal.timeout(15000)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error('Resend email API failed:', {
        status: response.status,
        message: result.message || result.error || 'Unknown email API error'
      });

      return res.status(502).json({
        message: 'Message could not be sent right now. Please try again later.'
      });
    }

    console.log('Contact email sent successfully:', {
      emailId: result.id
    });

    return res.status(200).json({
      success: true,
      message: 'Thanks! Your message has been sent successfully.'
    });

  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      console.error('Contact email delivery timed out.');

      return res.status(504).json({
        message: 'Email service timed out. Please try again later.'
      });
    }

    console.error('Contact email delivery failed:', error.message);

    return res.status(500).json({
      message: 'Message could not be sent right now. Please try again later.'
    });
  }
});

// Error handler
app.use((error, _req, res, _next) => {
  if (error.message === 'Origin is not allowed by CORS') {
    return res.status(403).json({
      message: 'This website is not allowed to use the contact API.'
    });
  }

  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({
      message: 'Invalid request body.'
    });
  }

  console.error('Server error:', error.message);

  return res.status(500).json({
    message: 'Unexpected server error.'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Portfolio contact API running on port ${PORT}`);
});
