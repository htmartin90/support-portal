const bcrypt = require('bcryptjs');
const db = require('./db');

// What a bcrypt hash looks like, for example $2b$10$ followed by 53 characters
const BCRYPT_HASH = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

// Hashes any passwords still saved as plain text.
// Runs each time the server starts and skips passwords that are already hashed.
async function hashPlainTextPasswords() {
  // A bcrypt hash is 60 characters, so make sure the column can hold one
  const [columns] = await db.query("SHOW COLUMNS FROM users LIKE 'password'");
  const varchar = columns[0].Type.match(/^(?:var)?char\((\d+)\)/i);

  if (varchar && Number(varchar[1]) < 60) {
    const nullable = columns[0].Null === 'YES' ? 'NULL' : 'NOT NULL';
    await db.query(`ALTER TABLE users MODIFY password VARCHAR(255) ${nullable}`);
  }

  const [users] = await db.query('SELECT id, password FROM users');
  let count = 0;

  for (const user of users) {
    if (!user.password || BCRYPT_HASH.test(user.password)) {
      continue;
    }

    const hash = await bcrypt.hash(user.password, 10);
    await db.query('UPDATE users SET password = ? WHERE id = ?', [hash, user.id]);
    count++;
  }

  if (count > 0) {
    console.log(`Hashed ${count} plain-text password(s).`);
  }
}

module.exports = hashPlainTextPasswords;
