require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const jwt = require('jsonwebtoken');
const passport = require('./config/passport');

const app = express();
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-only-secret-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax' },
  })
);
app.use(passport.initialize());
app.use(passport.session());

function issueTokenAndRedirect(req, res) {
  const token = jwt.sign(req.user, process.env.JWT_SECRET || 'dev-only-jwt-secret', {
    expiresIn: '7d',
  });
  // Hand the token to the frontend via a short-lived redirect param.
  // The frontend reads it once, stores it, and drops it from the URL.
  res.redirect(`${CLIENT_URL}/auth/callback#token=${token}`);
}

app.get('/health', (req, res) => res.json({ ok: true }));

// Tells the frontend which providers are actually configured, so the
// login screen only shows buttons that will work.
app.get('/auth/providers', (req, res) => {
  res.json({
    google: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    microsoft: !!(process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET),
  });
});

// --- Google ---
app.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
app.get(
  '/auth/google/callback',
  passport.authenticate('google', { session: true, failureRedirect: `${CLIENT_URL}/login?error=google` }),
  issueTokenAndRedirect
);

// --- Microsoft ---
app.get('/auth/microsoft', passport.authenticate('microsoft', { scope: ['user.read'] }));
app.get(
  '/auth/microsoft/callback',
  passport.authenticate('microsoft', { session: true, failureRedirect: `${CLIENT_URL}/login?error=microsoft` }),
  issueTokenAndRedirect
);

// Verifies a JWT the frontend is holding and returns the user it belongs to.
app.get('/auth/me', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    const user = jwt.verify(token, process.env.JWT_SECRET || 'dev-only-jwt-secret');
    res.json({ user });
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Sonic Lab auth server running on http://localhost:${PORT}`);
});
