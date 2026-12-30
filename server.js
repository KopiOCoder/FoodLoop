require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const db = require('./config/db');
const roles = require('./config/roles');
const { requireRole } = require('./middleware/auth');

const app = express();
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' }
}));

app.post('/api/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const { data: user, error } = await db.from('users')
      .select('user_id, name, password_hash, role, account_status')
      .eq('email', email)
      .maybeSingle();
    if (error) throw error;

    if (!user || !(await bcrypt.compare(password, user.password_hash)))
      return res.status(401).json({ error: 'Wrong email or password.' });
    if (user.account_status !== 'active')
      return res.status(403).json({ error: 'Your account is not active yet. An administrator needs to approve it.' });
    if (!roles.includes(user.role))
      return res.status(403).json({ error: 'Your account has no valid role.' });

    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.user = { id: user.user_id, name: user.name, role: user.role };
      res.json({ redirect: `/${user.role}` });
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/me', (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: 'Please log in.' });
  res.json(req.session.user);
});

app.post('/api/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));

roles.forEach((role) => {
  app.get(`/${role}`, requireRole(role), (req, res) =>
    res.sendFile(path.join(__dirname, 'role screens', `${role}.html`)));
});

app.get('/', (req, res) => res.redirect('/login.html'));
app.use(express.static(path.join(__dirname, 'public')));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Try again.' });
});

app.listen(3000, () => console.log('http://localhost:3000'));
