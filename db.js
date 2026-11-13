// Conexão com o PostgreSQL (Neon). A string vem da variável de ambiente DATABASE_URL.
const { Pool } = require("pg");
if (!process.env.DATABASE_URL) {
  console.error("\n[ERRO] Falta a variável DATABASE_URL (a conexão do Neon).");
  console.error("Crie um arquivo .env com: DATABASE_URL=postgresql://...neon.tech/...\n");
  process.exit(1);
}
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // o Neon exige SSL
  max: 5
});
module.exports = {
  q: (text, params) => pool.query(text, params),
  pool
};
