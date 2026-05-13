import bcrypt from "bcrypt";
import pool from "../config/db.js";

const createAdmin = async () => {
try {
    const name = "Administrador";
    const email = "admin@borkin.com";
    const password = "admin123";
    const role = "admin";

    const existingAdmin = await pool.query(
      "SELECT * FROM users WHERE email = $1",
        [email]
    );

    if (existingAdmin.rows.length > 0) {
        console.log("El usuario admin ya existe");
        process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
        `INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, $4)`,
        [name, email, hashedPassword, role]
    );

    console.log("Usuario admin creado correctamente");
    console.log("Email: admin@borkin.com");
    console.log("Contraseña: admin123");

    process.exit(0);
} catch (error) {
    console.error("Error creando admin:", error);
    process.exit(1);
}
};

createAdmin();