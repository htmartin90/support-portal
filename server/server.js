// Import packages
const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const bcrypt = require('bcryptjs');
const path = require('path');
const db = require('./db');
const hashPlainTextPasswords = require('./hash-passwords');

// the secret signs the session cookie, so the app should not run without one
if (!process.env.SESSION_SECRET) {
  console.error('SESSION_SECRET is not set. Add it to the environment variables.');
  process.exit(1);
}

// create app and set port
const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Render sits in front of the app and handles HTTPS
app.set('trust proxy', 1);

//middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Sessions are saved in MySQL. The browser only gets a cookie with a signed ID.
app.use('/api', session({
  name: 'portal.sid',
  secret: process.env.SESSION_SECRET,
  store: new MySQLStore({}, db),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true, // page scripts cannot read the cookie
    sameSite: 'lax', // other sites cannot send it with their requests
    secure: isProduction, // HTTPS only on the live site
    maxAge: 1000 * 60 * 60 * 24 // 1 day
  }
}));

// blocks anyone who is not logged in
function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Please log in.' });
  }

  next();
}

// checks that every value is text and is not blank
function allFilledIn(...values) {
  return values.every(value => typeof value === 'string' && value.trim() !== '');
}

// test the server
app.get('/api/test', (req, res) => {
  res.json({ message: 'Server is working.' });
});

// test database connection
app.get('/api/db-test', async (req, res) => {
  try {
    const [results] = await db.query('SELECT 1 + 1 AS result');

    res.json({
      message: 'Database connection works.',
      result: results[0].result
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database query failed.' });
  }
});

// registering a new user
app.post('/api/register', async (req, res) => {
  const { full_name, email, password } = req.body || {};

  if (!allFilledIn(full_name, email, password)) {
    return res.status(400).json({ error: 'Name, email and password are required.' });
  }

  // bcrypt only reads the first 72 bytes of a password
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ error: 'Password must be between 8 and 72 characters.' });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const sql = 'INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)';

    await db.query(sql, [full_name, email, hash]);

    res.json({ message: 'User registered successfully.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Email already exists.' });
    }

    console.error(err);
    res.status(500).json({ error: 'Failed to register user.' });
  }
});

// user login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (!allFilledIn(email, password)) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const [users] = await db.query('SELECT id, full_name, password FROM users WHERE email = ?', [email]);
    const user = users[0];

    // same message either way, so it does not reveal which part was wrong
    if (!user || !(await bcrypt.compare(password, user.password || ''))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // start a fresh session so an old session ID cannot be reused
    req.session.regenerate((err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Login failed.' });
      }

      req.session.userId = user.id;
      res.json({ full_name: user.full_name });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

// log out and delete the session
app.post('/api/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Logout failed.' });
    }

    res.clearCookie('portal.sid');
    res.json({ message: 'Logged out.' });
  });
});

// lets a page check that the user is logged in
app.get('/api/session', requireLogin, (req, res) => {
  res.json({ message: 'Logged in.' });
});

// submit new request
app.post('/api/requests', requireLogin, async (req, res) => {
  const { subject, category, description } = req.body || {};

  if (!allFilledIn(subject, category, description)) {
    return res.status(400).json({ error: 'Subject, category and description are required.' });
  }

  const sql = `
    INSERT INTO requests (user_id, subject, category, description)
    VALUES (?, ?, ?, ?)
  `;

  try {
    // the user ID comes from the session, never from the browser
    await db.query(sql, [req.session.userId, subject, category, description]);

    res.json({ message: 'Request submitted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to submit request.' });
  }
});

// get all requests for the logged-in user
app.get('/api/requests', requireLogin, async (req, res) => {
  const sql = 'SELECT * FROM requests WHERE user_id = ? ORDER BY created_at DESC';

  try {
    const [results] = await db.query(sql, [req.session.userId]);

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch requests.' });
  }
});

// get a request by ID, but only if it belongs to the logged-in user
app.get('/api/request/:id', requireLogin, async (req, res) => {
  const sql = 'SELECT * FROM requests WHERE id = ? AND user_id = ?';

  try {
    const [results] = await db.query(sql, [req.params.id, req.session.userId]);

    if (results.length === 0) {
      return res.status(404).json({ error: 'Request not found.' });
    }

    res.json(results[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch request detail.' });
  }
});

// hash any old plain-text passwords, then start the server
hashPlainTextPasswords()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Could not prepare the database:', err);
    process.exit(1);
  });
