import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

const generateToken = (user) => {
return jwt.sign(
    {
        id: user.id,
        role: user.role,
    },
    process.env.JWT_SECRET,
    {
        expiresIn: "1d",
    }
);
};

export const register = async (req, res) => {
try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
        message: "Todos los campos son obligatorios",
    });
    }

    if (password.length < 6) {
        return res.status(400).json({
        message: "La contraseña debe tener al menos 6 caracteres",
    });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await pool.query(
        "SELECT id FROM users WHERE email = $1",
        [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
        return res.status(409).json({
        message: "El email ya está registrado",
    });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
        `INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, email, role, created_at`,
        [name.trim(), normalizedEmail, hashedPassword, "cliente"]
    );

    const user = result.rows[0];

    const token = generateToken(user);

    res.status(201).json({
        message: "Usuario registrado correctamente",
        user,
        token,
    });
} catch (error) {
    console.error("Error en register:", error);

    res.status(500).json({
        message: "Error interno del servidor",
    });
}
};

export const login = async (req, res) => {
try {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
        message: "Email y contraseña son obligatorios",
    });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
        [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Credenciales incorrectas",
    });
    }

    const user = result.rows[0];

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        return res.status(401).json({
        message: "Credenciales incorrectas",
    });
    }

    const token = generateToken(user);

    res.json({
        message: "Login correcto",
        user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
    },
        token,
    });
} catch (error) {
    console.error("Error en login:", error);

    res.status(500).json({
        message: "Error interno del servidor",
    });
}
};

export const getMe = async (req, res) => {
try {
    const result = await pool.query(
        `SELECT id, name, email, role, created_at
        FROM users
        WHERE id = $1`,
        [req.user.id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({
        message: "Usuario no encontrado",
    });
    }

    res.json({
        user: result.rows[0],
    });
} catch (error) {
    console.error("Error en getMe:", error);

    res.status(500).json({
        message: "Error interno del servidor",
    });
}
};