import { useEffect, useState } from "react";
import api from "../services/api";

function ClientDashboard() {
const user = JSON.parse(localStorage.getItem("user"));

const [services, setServices] = useState([]);
const [appointments, setAppointments] = useState([]);

const [formData, setFormData] = useState({
    service_id: "",
    appointment_date: "",
    appointment_time: "",
    notes: "",
});

const [message, setMessage] = useState("");
const [error, setError] = useState("");
const [loadingServices, setLoadingServices] = useState(false);
const [loadingAppointments, setLoadingAppointments] = useState(false);
const [creatingAppointment, setCreatingAppointment] = useState(false);

const fetchServices = async () => {
try {
    setLoadingServices(true);
    setError("");

    const response = await api.get("/services", {
        params: {
        active: "true",
    },
    });

    setServices(response.data.services || []);
} catch (error) {
    console.error("Error cargando servicios:", error);

    setError(
        error.response?.data?.message || "Error al cargar los servicios"
    );
} finally {
    setLoadingServices(false);
}
};

const fetchMyAppointments = async () => {
    try {
        setLoadingAppointments(true);
        setError("");

        const response = await api.get("/appointments/my");

        setAppointments(response.data.appointments || []);
    } catch (error) {
        console.error("Error cargando turnos:", error);
        setError(
        error.response?.data?.message || "Error al cargar tus turnos"
    );
    } finally {
        setLoadingAppointments(false);
    }
};

useEffect(() => {
    fetchServices();
    fetchMyAppointments();
}, []);

useEffect(() => {
    if (!message && !error) return;

    const timer = setTimeout(() => {
        setMessage("");
        setError("");
    }, 4000);

    return () => clearTimeout(timer);
}, [message, error]);

const handleChange = (e) => {
    setFormData({
        ...formData,
        [e.target.name]: e.target.value,
    });
};

const handleCreateAppointment = async (e) => {
    e.preventDefault();

    try {
        setCreatingAppointment(true);
        setMessage("");
        setError("");

    await api.post("/appointments", {
        service_id: Number(formData.service_id),
        appointment_date: formData.appointment_date,
        appointment_time: formData.appointment_time,
        notes: formData.notes,
    });

    setMessage("Turno reservado correctamente");

    setFormData({
        service_id: "",
        appointment_date: "",
        appointment_time: "",
        notes: "",
    });

    fetchMyAppointments();
    } catch (error) {
        setError(
        error.response?.data?.message || "Error al reservar el turno"
    );
    } finally {
        setCreatingAppointment(false);
    }
};

const handleCancelAppointment = async (appointmentId) => {
    const confirmCancel = window.confirm(
        "¿Seguro que querés cancelar este turno?"
    );

    if (!confirmCancel) return;

    try {
        setMessage("");
        setError("");

        await api.put(`/appointments/${appointmentId}/cancel`);

        setMessage("Turno cancelado correctamente");

        fetchMyAppointments();
    } catch (error) {
        setError(
        error.response?.data?.message || "Error al cancelar el turno"
    );
    }
};

const formatDate = (dateValue) => {
    if (!dateValue) return "";

    const dateString = String(dateValue).split("T")[0];

    const [year, month, day] = dateString.split("-");

    return `${day}/${month}/${year}`;
};

const formatTime = (timeValue) => {
    return timeValue?.slice(0, 5);
};

const getStatusClass = (status) => {
    return `status-badge status-${status}`;
};

return (
    <main className="page">
        <section className="page-header">
            <p className="section-tag">Cliente</p>

            <h1>Panel de reservas</h1>

            <p>
                Hola {user?.name}, desde acá podés ver los servicios disponibles,
                reservar nuevos turnos y consultar tus reservas.
            </p>
        </section>

        {(message || error) && (
            <div className={error ? "alert alert-error" : "alert alert-success"}>
                {error || message}
            </div>
        )}

        <section className="dashboard-grid">
            <article className="panel-card">
            <div className="panel-header">
                <div>
                    <p className="section-tag">Reservas</p>
                    <h2>Reservar turno</h2>
                </div>
            </div>

            <form className="form" onSubmit={handleCreateAppointment}>
                <div className="form-group">
                <label>Servicio</label>

                <select
                    name="service_id"
                    value={formData.service_id}
                    onChange={handleChange}
                >
                    <option value="">Seleccionar servicio</option>

                    {services.map((service) => (
                    <option key={service.id} value={service.id}>
                        {service.name} - ${service.price} -{" "}
                        {service.duration_minutes} min
                    </option>
                ))}
                </select>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label>Fecha</label>

                    <input
                        type="date"
                        name="appointment_date"
                        value={formData.appointment_date}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Horario</label>

                    <select
                        name="appointment_time"
                        value={formData.appointment_time}
                        onChange={handleChange}
                    >
                        <option value="">Seleccionar horario</option>
                        <option value="09:00">09:00</option>
                        <option value="09:30">09:30</option>
                        <option value="10:00">10:00</option>
                        <option value="10:30">10:30</option>
                        <option value="11:00">11:00</option>
                        <option value="11:30">11:30</option>
                        <option value="12:00">12:00</option>
                        <option value="12:30">12:30</option>
                        <option value="13:00">13:00</option>
                        <option value="13:30">13:30</option>
                        <option value="14:00">14:00</option>
                        <option value="14:30">14:30</option>
                        <option value="15:00">15:00</option>
                        <option value="15:30">15:30</option>
                        <option value="16:00">16:00</option>
                        <option value="16:30">16:30</option>
                        <option value="17:00">17:00</option>
                        <option value="17:30">17:30</option>
                    </select>
                </div>
            </div>

            <div className="form-group">
                <label>Observaciones</label>

                <textarea
                    name="notes"
                    placeholder="Ejemplo: prefiero llegar unos minutos antes"
                    value={formData.notes}
                    onChange={handleChange}
                />
            </div>

            <button
                className="btn btn-primary full-btn"
                disabled={creatingAppointment}
            >
                {creatingAppointment ? "Reservando..." : "Reservar turno"}
            </button>
            </form>
        </article>

        <article className="panel-card">
            <div className="panel-header">
                <div>
                    <p className="section-tag">Servicios</p>
                    <h2>Servicios disponibles</h2>
                </div>

                <button className="btn btn-secondary" onClick={fetchServices}>
                    Actualizar
                </button>
            </div>

        {loadingServices ? (
            <p className="muted-text">Cargando servicios...</p>
        ) : services.length === 0 ? (
            <p className="muted-text">No hay servicios disponibles.</p>
        ) : (
            <div className="services-list">
                {services.map((service) => (
                <div className="service-item" key={service.id}>
                    <div>
                        <h3>{service.name}</h3>
                        <p>{service.description || "Sin descripción"}</p>
                    </div>

                <div className="service-meta">
                    <span>${service.price}</span>
                    <span>{service.duration_minutes} min</span>
                </div>
                </div>
            ))}
            </div>
        )}
        </article>
    </section>

    <section className="panel-card appointments-section">
        <div className="panel-header">
            <div>
                <p className="section-tag">Historial</p>
                <h2>Mis reservas</h2>
            </div>

            <button className="btn btn-secondary" onClick={fetchMyAppointments}>
                Actualizar
            </button>
        </div>

        {loadingAppointments ? (
            <p className="muted-text">Cargando turnos...</p>
        ) : appointments.length === 0 ? (
            <p className="muted-text">Todavía no tenés turnos reservados.</p>
        ) : (
            <div className="appointments-list">
            {appointments.map((appointment) => (
                <article className="appointment-card" key={appointment.id}>
                    <div>
                        <h3>{appointment.service_name}</h3>

                        <p>
                            {formatDate(appointment.appointment_date)} -{" "}
                            {formatTime(appointment.appointment_time)}
                        </p>

                    {appointment.notes && (
                    <p className="appointment-notes">
                        Nota: {appointment.notes}
                    </p>
                    )}
                </div>

                <div className="appointment-actions">
                    <span className={getStatusClass(appointment.status)}>
                        {appointment.status}
                    </span>

                    {appointment.status !== "cancelado" &&
                    appointment.status !== "finalizado" && (
                        <button
                            className="btn btn-danger"
                            onClick={() =>
                            handleCancelAppointment(appointment.id)
                        }
                        >
                            Cancelar
                        </button>
                    )}
                </div>
            </article>
            ))}
        </div>
        )}
    </section>
    </main>
);
}

export default ClientDashboard;