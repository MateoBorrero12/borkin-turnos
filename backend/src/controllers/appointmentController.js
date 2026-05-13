import pool from "../config/db.js";
import {
  isValidDateFormat,
  validateAppointmentDateTime,
} from "../utils/appointmentValidations.js";

const VALID_STATUSES = ["pendiente", "confirmado", "cancelado", "finalizado"];

export const createAppointment = async (req, res) => {
  try {
    const { service_id, appointment_date, appointment_time, notes } = req.body;

    if (!service_id || !appointment_date || !appointment_time) {
      return res.status(400).json({
        message: "Servicio, fecha y horario son obligatorios",
      });
    }

    const dateTimeValidation = validateAppointmentDateTime(
      appointment_date,
      appointment_time
    );

    if (!dateTimeValidation.isValid) {
      return res.status(400).json({
        message: dateTimeValidation.message,
      });
    }

    const serviceExists = await pool.query(
      "SELECT id, active FROM services WHERE id = $1",
      [service_id]
    );

    if (serviceExists.rows.length === 0) {
      return res.status(404).json({
        message: "Servicio no encontrado",
      });
    }

    if (!serviceExists.rows[0].active) {
      return res.status(400).json({
        message: "El servicio no está disponible",
      });
    }

    const duplicatedAppointment = await pool.query(
        `SELECT id
        FROM appointments
        WHERE appointment_date = $1
        AND appointment_time = $2
        AND status IN ('pendiente', 'confirmado')`,
      [appointment_date, appointment_time]
    );

    if (duplicatedAppointment.rows.length > 0) {
      return res.status(409).json({
        message: "Ya existe un turno reservado para esa fecha y horario",
      });
    }

    const result = await pool.query(
        `INSERT INTO appointments 
        (user_id, service_id, appointment_date, appointment_time, status, notes)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING 
        id, 
        user_id, 
        service_id, 
        appointment_date, 
        appointment_time, 
        status, 
        notes, 
        created_at`,
      [
        req.user.id,
        service_id,
        appointment_date,
        appointment_time,
        "pendiente",
        notes ? notes.trim() : "",
      ]
    );

    res.status(201).json({
      message: "Turno reservado correctamente",
      appointment: result.rows[0],
    });
  } catch (error) {
    console.error("Error en createAppointment:", error);

    res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};

export const getAllAppointments = async (req, res) => {
  try {
    const { date, status } = req.query;

    const values = [];

    let query = `
      SELECT 
        appointments.id,
        appointments.appointment_date,
        appointments.appointment_time,
        appointments.status,
        appointments.notes,
        appointments.created_at,
        users.id AS user_id,
        users.name AS user_name,
        users.email AS user_email,
        services.id AS service_id,
        services.name AS service_name,
        services.price AS service_price,
        services.duration_minutes
      FROM appointments
      INNER JOIN users ON appointments.user_id = users.id
      INNER JOIN services ON appointments.service_id = services.id
      WHERE 1 = 1
    `;

    if (date) {
      if (!isValidDateFormat(date)) {
        return res.status(400).json({
          message: "La fecha debe tener el formato YYYY-MM-DD",
        });
      }

      values.push(date);
      query += ` AND appointments.appointment_date = $${values.length}`;
    }

    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          message: "Estado inválido",
        });
      }

      values.push(status);
      query += ` AND appointments.status = $${values.length}`;
    }

    query += `
      ORDER BY appointments.appointment_date ASC, appointments.appointment_time ASC
    `;

    const result = await pool.query(query, values);

    res.json({
      appointments: result.rows,
    });
  } catch (error) {
    console.error("Error en getAllAppointments:", error);

    res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};

export const getMyAppointments = async (req, res) => {
  try {
    const { status } = req.query;

    const values = [req.user.id];

    let query = `
      SELECT 
        appointments.id,
        appointments.appointment_date,
        appointments.appointment_time,
        appointments.status,
        appointments.notes,
        appointments.created_at,
        services.id AS service_id,
        services.name AS service_name,
        services.price AS service_price,
        services.duration_minutes
      FROM appointments
      INNER JOIN services ON appointments.service_id = services.id
      WHERE appointments.user_id = $1
    `;

    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          message: "Estado inválido",
        });
      }

      values.push(status);
      query += ` AND appointments.status = $${values.length}`;
    }

    query += `
      ORDER BY appointments.appointment_date ASC, appointments.appointment_time ASC
    `;

    const result = await pool.query(query, values);

    res.json({
      appointments: result.rows,
    });
  } catch (error) {
    console.error("Error en getMyAppointments:", error);

    res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};

export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        message: "El estado es obligatorio",
      });
    }

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        message: "Estado inválido",
      });
    }

    const appointmentExists = await pool.query(
      "SELECT id FROM appointments WHERE id = $1",
      [id]
    );

    if (appointmentExists.rows.length === 0) {
      return res.status(404).json({
        message: "Turno no encontrado",
      });
    }

    const result = await pool.query(
        `UPDATE appointments
        SET status = $1
        WHERE id = $2
        RETURNING 
        id, 
        user_id, 
        service_id, 
        appointment_date, 
        appointment_time, 
        status, 
        notes, 
        created_at`,
      [status, id]
    );

    res.json({
      message: "Estado del turno actualizado correctamente",
      appointment: result.rows[0],
    });
  } catch (error) {
    console.error("Error en updateAppointmentStatus:", error);

    res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};

export const cancelMyAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const appointmentExists = await pool.query(
      `SELECT id, user_id, status
       FROM appointments
       WHERE id = $1`,
      [id]
    );

    if (appointmentExists.rows.length === 0) {
      return res.status(404).json({
        message: "Turno no encontrado",
      });
    }

    const appointment = appointmentExists.rows[0];

    if (appointment.user_id !== req.user.id) {
      return res.status(403).json({
        message: "No podés cancelar un turno que no te pertenece",
      });
    }

    if (appointment.status === "finalizado") {
      return res.status(400).json({
        message: "No se puede cancelar un turno finalizado",
      });
    }

    if (appointment.status === "cancelado") {
      return res.status(400).json({
        message: "El turno ya está cancelado",
      });
    }

    const result = await pool.query(
      `UPDATE appointments
       SET status = 'cancelado'
       WHERE id = $1
       RETURNING 
        id, 
        user_id, 
        service_id, 
        appointment_date, 
        appointment_time, 
        status, 
        notes, 
        created_at`,
      [id]
    );

    res.json({
      message: "Turno cancelado correctamente",
      appointment: result.rows[0],
    });
  } catch (error) {
    console.error("Error en cancelMyAppointment:", error);

    res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};