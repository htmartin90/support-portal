const mysql = require('mysql2/promise');

// A pool opens new connections as needed, so one dropped connection
// does not take the whole app down
const db = mysql.createPool({
    host: process.env.MYSQLHOST,
    port: process.env.MYSQLPORT,
    user: process.env.MYSQLUSER,
    password: process.env.MYSQLPASSWORD,
    database: process.env.MYSQLDATABASE
});

module.exports = db;
