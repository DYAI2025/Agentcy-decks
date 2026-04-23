const express = require('express');
const path = require('path');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Contact form endpoint
app.post('/api/contact', async (req, res) => {
  const { name, email, company, service, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, Email und Nachricht sind erforderlich.' });
  }

  // If SMTP env vars are set, send email; otherwise just log
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransporter({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: `"VSA Website" <${process.env.SMTP_USER}>`,
        to: process.env.CONTACT_EMAIL || 'info@virtualserviceagency.de',
        subject: `Neue Anfrage von ${name} – ${service || 'Allgemein'}`,
        html: `
          <h2>Neue Kontaktanfrage</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Unternehmen:</strong> ${company || '–'}</p>
          <p><strong>Service:</strong> ${service || '–'}</p>
          <p><strong>Nachricht:</strong></p>
          <p>${message.replace(/\n/g, '<br>')}</p>
        `,
      });
    } catch (err) {
      console.error('Email error:', err);
      // Don't fail the request – just log it
    }
  } else {
    console.log('Contact form submission:', { name, email, company, service, message });
  }

  res.json({ success: true, message: 'Nachricht erfolgreich gesendet.' });
});

// Serve index.html for all routes (SPA fallback)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Virtual Service Agency running on port ${PORT}`);
});
