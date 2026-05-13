import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

pool.on("connect", () => {
    console.log("Base de datos conectada");
});

pool.on("error", (error) => {
    console.error("Error inesperado en PostgreSQL:", error);
});

export default pool;