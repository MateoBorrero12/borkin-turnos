import pool from "../config/db.js";

export const getServices = async (req, res) => {
  try {
    const { active } = req.query;

    const values = [];

    let query = `
      SELECT id, name, description, price, duration_minutes, active, created_at
      FROM services
      WHERE 1 = 1
    `;

    if (active === "true") {
      values.push(true);
      query += ` AND active = $${values.length}`;
    }

    if (active === "false") {
      values.push(false);
      query += ` AND active = $${values.length}`;
    }

    query += `
      ORDER BY id ASC
    `;

    const result = await pool.query(query, values);

    res.json({
      services: result.rows,
    });
  } catch (error) {
    console.error("Error en getServices:", error);

    res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};

export const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT id, name, description, price, duration_minutes, active, created_at
      FROM services
      WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Servicio no encontrado",
      });
    }

    res.json({
      service: result.rows[0],
    });
  } catch (error) {
    console.error("Error en getServiceById:", error);

    res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};

export const createService = async (req, res) => {
  try {
    const { name, description, price, duration_minutes, active } = req.body;

    if (!name || !price || !duration_minutes) {
      return res.status(400).json({
        message: "Nombre, precio y duración son obligatorios",
      });
    }

    if (Number(price) <= 0) {
      return res.status(400).json({
        message: "El precio debe ser mayor a 0",
      });
    }

    if (Number(duration_minutes) <= 0) {
      return res.status(400).json({
        message: "La duración debe ser mayor a 0",
      });
    }

    const result = await pool.query(
        `INSERT INTO services (name, description, price, duration_minutes, active)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, name, description, price, duration_minutes, active, created_at`,
      [
        name.trim(),
        description ? description.trim() : "",
        Number(price),
        Number(duration_minutes),
        active !== undefined ? active : true,
      ]
    );

    res.status(201).json({
      message: "Servicio creado correctamente",
      service: result.rows[0],
    });
  } catch (error) {
    console.error("Error en createService:", error);

    res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};

export const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, duration_minutes, active } = req.body;

    if (!name || !price || !duration_minutes) {
      return res.status(400).json({
        message: "Nombre, precio y duración son obligatorios",
      });
    }

    if (Number(price) <= 0) {
      return res.status(400).json({
        message: "El precio debe ser mayor a 0",
      });
    }

    if (Number(duration_minutes) <= 0) {
      return res.status(400).json({
        message: "La duración debe ser mayor a 0",
      });
    }

    const serviceExists = await pool.query(
      "SELECT id FROM services WHERE id = $1",
      [id]
    );

    if (serviceExists.rows.length === 0) {
      return res.status(404).json({
        message: "Servicio no encontrado",
      });
    }

    const result = await pool.query(
        `UPDATE services
        SET name = $1,
        description = $2,
        price = $3,
        duration_minutes = $4,
        active = $5
        WHERE id = $6
        RETURNING id, name, description, price, duration_minutes, active, created_at`,
      [
        name.trim(),
        description ? description.trim() : "",
        Number(price),
        Number(duration_minutes),
        active !== undefined ? active : true,
        id,
      ]
    );

    res.json({
      message: "Servicio actualizado correctamente",
      service: result.rows[0],
    });
  } catch (error) {
    console.error("Error en updateService:", error);

    res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};

export const toggleServiceStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const serviceExists = await pool.query(
      "SELECT id, active FROM services WHERE id = $1",
      [id]
    );

    if (serviceExists.rows.length === 0) {
      return res.status(404).json({
        message: "Servicio no encontrado",
      });
    }

    const currentStatus = serviceExists.rows[0].active;
    const newStatus = !currentStatus;

    const result = await pool.query(
        `UPDATE services
        SET active = $1
        WHERE id = $2
        RETURNING id, name, description, price, duration_minutes, active, created_at`,
        [newStatus, id]
    );

    res.json({
      message: newStatus
        ? "Servicio reactivado correctamente"
        : "Servicio desactivado correctamente",
      service: result.rows[0],
    });
  } catch (error) {
    console.error("Error en toggleServiceStatus:", error);

    res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};