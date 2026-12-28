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

  // A transaction saves every change together, or none of them if something fails
  const connection = await db.getConnection();
  let count = 0;

  try {
    await connection.beginTransaction();

    const [users] = await connection.query('SELECT id, password FROM users FOR UPDATE');

    for (const user of users) {
      if (!user.password || BCRYPT_HASH.test(user.password)) {
        continue;
      }

      const hash = await bcrypt.hash(user.password, 10);
      await connection.query('UPDATE users SET password = ? WHERE id = ?', [hash, user.id]);

      // Read the hash back and make sure the original password still matches it
      const [saved] = await connection.query('SELECT password FROM users WHERE id = ?', [user.id]);

      if (!(await bcrypt.compare(user.password, saved[0].password))) {
        throw new Error(`Password check failed for user ${user.id}. No passwords were changed.`);
      }

      count++;
    }

    await connection.commit();
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }

  if (count > 0) {
    console.log(`Hashed ${count} plain-text password(s).`);
  }
}

module.exports = hashPlainTextPasswords;
