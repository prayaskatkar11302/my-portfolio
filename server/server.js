import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import nodemailer from 'nodemailer';
import rateLimit from 'express-rate-limit';

const app = express();

app.set('trust proxy', 1);

const PORT = Number(process.env.PORT) || 5000;
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    // Requests without an Origin header (health checks/curl) are allowed.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json({ limit: '20kb' }));

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many messages sent. Please try again after 15 minutes.' }
});

const clean = (value) => (typeof value === 'string' ? value.trim() : '');
const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'portfolio-contact-api' });
});

app.post('/api/contact', contactLimiter, async (req, res) => {
  const name = clean(req.body?.name);
  const email = clean(req.body?.email).toLowerCase();
  const subject = clean(req.body?.subject);
  const message = clean(req.body?.message);

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ message: 'Please fill in all fields.' });
  }
  if (name.length > 100 || subject.length > 150 || message.length > 5000 || email.length > 254) {
    return res.status(400).json({ message: 'One or more fields exceed the allowed length.' });
  }
  if (!emailPattern.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }

  const { SMTP_USER, SMTP_PASS, CONTACT_TO } = process.env;
  if (!SMTP_USER || !SMTP_PASS || !CONTACT_TO) {
    console.error('Contact email configuration is incomplete. Check SMTP_USER, SMTP_PASS and CONTACT_TO.');
    return res.status(503).json({ message: 'Contact service is not configured yet. Please try again later.' });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: SMTP_USER, pass: SMTP_PASS }
    });

    await transporter.sendMail({
      from: `Portfolio Contact <${SMTP_USER}>`,
      to: CONTACT_TO,
      replyTo: email,
      subject: `Portfolio enquiry: ${subject}`,
      text: `New portfolio contact message\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#222;max-width:650px">
          <h2>New portfolio enquiry</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
          <hr />
          <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
        </div>`
    });

    return res.status(200).json({ message: 'Thanks! Your message has been sent successfully.' });
  } catch (error) {
    console.error('Contact email delivery failed:', error.message);
    return res.status(500).json({ message: 'Message could not be sent right now. Please try again later.' });
  }
});

app.use((error, _req, res, _next) => {
  if (error.message === 'Origin is not allowed by CORS') {
    return res.status(403).json({ message: 'This website is not allowed to use the contact API.' });
  }
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ message: 'Invalid request body.' });
  }
  console.error(error);
  return res.status(500).json({ message: 'Unexpected server error.' });
});

app.listen(PORT, () => {
  console.log(`Portfolio contact API running on port ${PORT}`);
});
