// Import packages
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

// create app and set port
const app = express();
const PORT = process.env.PORT || 3000;

//middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// test the server
app.get('/api/test', (req, res) => {
  res.json({ message: 'Server is working.' });
});

// test database connection
app.get('/api/db-test', (req, res) => {
  db.query('SELECT 1 + 1 AS result', (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database query failed.' });
    }

    res.json({
      message: 'Database connection works.',
      result: results[0].result
    });
  });
});

// registering a new user
app.post('/api/register', (req, res) => {
  const { full_name, email, password } = req.body;

  const sql = 'INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)';

  db.query(sql, [full_name, email, password], (err, result) => {
    if (err) {
      console.error(err);

      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'Email already exists.' });
      }

      return res.status(500).json({ error: 'Failed to register user.' });
    }

    res.json({ message: 'User registered successfully.' });

  });
});

// user login 
app.post('/api/login', (req,res) => {
  const { email, password } = req.body;

  const sql = 'SELECT * FROM users WHERE email = ? AND password = ?';

  db.query(sql, [email, password], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Login failed.' });
    }

    if (results.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.json(results[0]);
  });
});

// submit new request
app.post('/api/requests', (req, res) => {
  const { user_id, subject, category, description } = req.body;

  const sql = `
    INSERT INTO requests (user_id, subject, category, description)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql, [user_id, subject, category, description], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Failed to submit request.' });
    }

    res.json({ message: 'Request submitted successfully.' })
  });
});

// need to get all requests from a single user
app.get('/api/requests/:userId', (req, res) => {
  const { userId } = req.params;

  const sql = 'SELECT * FROM requests WHERE user_id = ? ORDER BY created_at DESC';

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Failed to fetch requests.'});
    }

    res.json(results);
  });
});

// get a request by ID
app.get('/api/request/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'SELECT * FROM requests WHERE id = ?';

  db.query(sql, [id], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Failed to fetch request detail.' });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: 'Request not found.' });
    }

    res.json(results[0]);
  });
});

// start the server 
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});