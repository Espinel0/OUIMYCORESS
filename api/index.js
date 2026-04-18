const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Transporter email
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Stockage temporaire des codes de récupération (en prod, utiliser Redis/Firestore)
const recoveryCodes = new Map();

// Endpoint: Envoyer code de récupération par email
app.post('/api/send-recovery-code', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email requis' });

  const code = Math.random().toString(36).substring(2, 8).toUpperCase();
  recoveryCodes.set(email, { code, expires: Date.now() + 15 * 60 * 1000 });

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'OuiMyCoress <noreply@ouimycoress.com>',
      to: email,
      subject: '🔐 Votre code de récupération OuiMyCoress',
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; background: #0a0a0f; color: #fff; padding: 40px; border-radius: 16px; max-width: 480px; margin: auto;">
          <h1 style="color: #c8ff00; font-size: 28px; margin-bottom: 8px;">OuiMyCoress</h1>
          <p style="color: #aaa; margin-bottom: 32px;">Récupération de compte</p>
          <p style="margin-bottom: 16px;">Voici votre code de récupération :</p>
          <div style="background: #1a1a2e; border: 2px solid #c8ff00; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
            <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #c8ff00;">${code}</span>
          </div>
          <p style="color: #888; font-size: 13px;">Ce code expire dans 15 minutes. Ne le partagez avec personne.</p>
        </div>
      `,
    });
    res.json({ success: true, message: 'Code envoyé' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur envoi email' });
  }
});

// Endpoint: Vérifier code de récupération
app.post('/api/verify-recovery-code', (req, res) => {
  const { email, code } = req.body;
  const stored = recoveryCodes.get(email);
  if (!stored) return res.status(400).json({ error: 'Aucun code pour cet email' });
  if (Date.now() > stored.expires) {
    recoveryCodes.delete(email);
    return res.status(400).json({ error: 'Code expiré' });
  }
  if (stored.code !== code.toUpperCase()) {
    return res.status(400).json({ error: 'Code incorrect' });
  }
  recoveryCodes.delete(email);
  res.json({ success: true });
});

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

module.exports = app;
