const { Pool } = require("pg");

const pool = new Pool({
  user: "johnny",
  host: "localhost",
  database: "joyas",
  password: "postgres",
  port: 5432,
});

module.exports = pool;
