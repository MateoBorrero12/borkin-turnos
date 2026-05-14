import { useEffect, useState } from "react";
import api from "../services/api";

function AdminDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));

  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);

  const [filters, setFilters] = useState({
    date: "",
    status: "",
  });

  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    price: "",
    duration_minutes: "",
    active: true,
  });

  const [editingServiceId, setEditingServiceId] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [loadingServices, setLoadingServices] = useState(false);
  const [savingService, setSavingService] = useState(false);

  const fetchAppointments = async (customFilters = filters) => {
    try {
      setLoadingAppointments(true);
      setError("");

      const params = {};

      if (customFilters.date) {
        params.date = customFilters.date;
      }

      if (customFilters.status) {
        params.status = customFilters.status;
      }

      const response = await api.get("/appointments", { params });

      setAppointments(response.data.appointments || []);
    } catch (error) {
      console.error("Error cargando turnos:", error);
      setAppointments([]);
      setError(error.response?.data?.message || "Error al cargar los turnos");
    } finally {
      setLoadingAppointments(false);
    }
  };

  const fetchServices = async () => {
    try {
      setLoadingServices(true);
      setError("");

      const response = await api.get("/services");

      setServices(response.data.services || []);
    } catch (error) {
      console.error("Error cargando servicios:", error);
      setServices([]);
      setError(error.response?.data?.message || "Error al cargar los servicios");
    } finally {
      setLoadingServices(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchServices();
  }, []);

  useEffect(() => {
    if (!message && !error) return;

    const timer = setTimeout(() => {
      setMessage("");
      setError("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [message, error]);

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleApplyFilters = (e) => {
    e.preventDefault();
    fetchAppointments(filters);
  };

  const handleClearFilters = () => {
    const emptyFilters = {
      date: "",
      status: "",
    };

    setFilters(emptyFilters);
    fetchAppointments(emptyFilters);
  };

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      setMessage("");
      setError("");

      await api.put(`/appointments/${appointmentId}/status`, {
        status: newStatus,
      });

      setMessage("Estado del turno actualizado correctamente");
      fetchAppointments(filters);
    } catch (error) {
      setError(
        error.response?.data?.message || "Error al actualizar el estado"
      );
    }
  };

  const handleServiceFormChange = (e) => {
    const { name, value, type, checked } = e.target;

    setServiceForm({
      ...serviceForm,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const resetServiceForm = () => {
    setServiceForm({
      name: "",
      description: "",
      price: "",
      duration_minutes: "",
      active: true,
    });

    setEditingServiceId(null);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();

    try {
      setSavingService(true);
      setMessage("");
      setError("");

      const payload = {
        name: serviceForm.name,
        description: serviceForm.description,
        price: Number(serviceForm.price),
        duration_minutes: Number(serviceForm.duration_minutes),
        active: serviceForm.active,
      };

      if (editingServiceId) {
        await api.put(`/services/${editingServiceId}`, payload);
        setMessage("Servicio actualizado correctamente");
      } else {
        await api.post("/services", payload);
        setMessage("Servicio creado correctamente");
      }

      resetServiceForm();
      fetchServices();
    } catch (error) {
      setError(error.response?.data?.message || "Error al guardar el servicio");
    } finally {
      setSavingService(false);
    }
  };

  const handleEditService = (service) => {
    setEditingServiceId(service.id);

    setServiceForm({
      name: service.name,
      description: service.description || "",
      price: service.price,
      duration_minutes: service.duration_minutes,
      active: service.active,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleToggleServiceStatus = async (service) => {
    const action = service.active ? "desactivar" : "reactivar";

    const confirmAction = window.confirm(
      `¿Seguro que querés ${action} este servicio?`
    );

    if (!confirmAction) return;

    try {
      setMessage("");
      setError("");

      const response = await api.patch(`/services/${service.id}/toggle-status`);

      setMessage(response.data.message);
      fetchServices();
    } catch (error) {
      setError(
        error.response?.data?.message || `Error al ${action} el servicio`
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
        <p className="section-tag">Administrador</p>

        <h1>Panel de administración</h1>

        <p>
          Hola {user?.name}, desde acá podés gestionar turnos, cambiar estados
          de reservas y administrar los servicios disponibles.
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
              <p className="section-tag">Servicios</p>
              <h2>{editingServiceId ? "Editar servicio" : "Crear servicio"}</h2>
            </div>
          </div>

          <form className="form" onSubmit={handleSaveService}>
            <div className="form-group">
              <label>Nombre</label>

              <input
                type="text"
                name="name"
                placeholder="Ejemplo: Corte de pelo"
                value={serviceForm.name}
                onChange={handleServiceFormChange}
              />
            </div>

            <div className="form-group">
              <label>Descripción</label>

              <textarea
                name="description"
                placeholder="Descripción breve del servicio"
                value={serviceForm.description}
                onChange={handleServiceFormChange}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Precio</label>

                <input
                  type="number"
                  name="price"
                  placeholder="5000"
                  value={serviceForm.price}
                  onChange={handleServiceFormChange}
                />
              </div>

              <div className="form-group">
                <label>Duración en minutos</label>

                <input
                  type="number"
                  name="duration_minutes"
                  placeholder="30"
                  value={serviceForm.duration_minutes}
                  onChange={handleServiceFormChange}
                />
              </div>
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                name="active"
                checked={serviceForm.active}
                onChange={handleServiceFormChange}
              />
              Servicio activo
            </label>

            <div className="form-actions">
              <button className="btn btn-primary" disabled={savingService}>
                {savingService
                  ? "Guardando..."
                  : editingServiceId
                  ? "Actualizar servicio"
                  : "Crear servicio"}
              </button>

              {editingServiceId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetServiceForm}
                >
                  Cancelar edición
                </button>
              )}
            </div>
          </form>
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="section-tag">Filtros</p>
              <h2>Buscar turnos</h2>
            </div>
          </div>

          <form className="form" onSubmit={handleApplyFilters}>
            <div className="form-group">
              <label>Fecha</label>

              <input
                type="date"
                name="date"
                value={filters.date}
                onChange={handleFilterChange}
              />
            </div>

            <div className="form-group">
              <label>Estado</label>

              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
              >
                <option value="">Todos</option>
                <option value="pendiente">Pendiente</option>
                <option value="confirmado">Confirmado</option>
                <option value="cancelado">Cancelado</option>
                <option value="finalizado">Finalizado</option>
              </select>
            </div>

            <div className="form-actions">
              <button className="btn btn-primary">Aplicar filtros</button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClearFilters}
              >
                Limpiar
              </button>
            </div>
          </form>
        </article>
      </section>

      <section className="panel-card appointments-section">
        <div className="panel-header">
          <div>
            <p className="section-tag">Reservas</p>
            <h2>Turnos registrados</h2>
          </div>

          <button
            className="btn btn-secondary"
            onClick={() => fetchAppointments(filters)}
          >
            Actualizar
          </button>
        </div>

        {loadingAppointments ? (
          <p className="muted-text">Cargando turnos...</p>
        ) : appointments.length === 0 ? (
          <p className="muted-text">No hay turnos para mostrar.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Servicio</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Estado</th>
                  <th>Cambiar estado</th>
                </tr>
              </thead>

              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>
                      <strong>{appointment.user_name}</strong>
                      <span>{appointment.user_email}</span>
                    </td>

                    <td>
                      <strong>{appointment.service_name}</strong>
                      <span>{appointment.duration_minutes} min</span>
                    </td>

                    <td>{formatDate(appointment.appointment_date)}</td>

                    <td>{formatTime(appointment.appointment_time)}</td>

                    <td>
                      <span className={getStatusClass(appointment.status)}>
                        {appointment.status}
                      </span>
                    </td>

                    <td>
                      <select
                        className="status-select"
                        value={appointment.status}
                        onChange={(e) =>
                          handleStatusChange(appointment.id, e.target.value)
                        }
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="confirmado">Confirmado</option>
                        <option value="cancelado">Cancelado</option>
                        <option value="finalizado">Finalizado</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel-card appointments-section">
        <div className="panel-header">
          <div>
            <p className="section-tag">Catálogo</p>
            <h2>Servicios cargados</h2>
          </div>

          <button className="btn btn-secondary" onClick={fetchServices}>
            Actualizar
          </button>
        </div>

        {loadingServices ? (
          <p className="muted-text">Cargando servicios...</p>
        ) : services.length === 0 ? (
          <p className="muted-text">No hay servicios cargados.</p>
        ) : (
          <div className="services-list">
            {services.map((service) => (
              <article
                className="service-item admin-service-item"
                key={service.id}
              >
                <div>
                  <h3>{service.name}</h3>

                  <p>{service.description || "Sin descripción"}</p>

                  <div className="service-status-row">
                    <span
                      className={
                        service.active
                          ? "status-badge status-confirmado"
                          : "status-badge status-cancelado"
                      }
                    >
                      {service.active ? "activo" : "inactivo"}
                    </span>
                  </div>
                </div>

                <div className="service-meta">
                  <span>${service.price}</span>
                  <span>{service.duration_minutes} min</span>

                  <button
                    className="btn btn-secondary small-btn"
                    onClick={() => handleEditService(service)}
                  >
                    Editar
                  </button>

                  <button
                    className={
                      service.active
                        ? "btn btn-danger small-btn"
                        : "btn btn-success small-btn"
                    }
                    onClick={() => handleToggleServiceStatus(service)}
                  >
                    {service.active ? "Desactivar" : "Reactivar"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;