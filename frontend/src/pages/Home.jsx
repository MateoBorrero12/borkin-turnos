import { Link } from "react-router-dom";

function Home() {
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-content">
          <p className="section-tag">Sistema de reservas online</p>

          <h1>Gestión de turnos simple para negocios organizados</h1>

          <p className="home-description">
            Borkin Turnos es una aplicación fullstack para administrar reservas,
            servicios y estados de turnos desde una plataforma clara, segura y
            adaptable a distintos tipos de negocios.
          </p>

          <div className="home-buttons">
            <Link to="/register" className="btn btn-primary">
              Reservar como cliente
            </Link>

            <Link to="/login" className="btn btn-secondary">
              Iniciar sesión
            </Link>
          </div>

          <div className="demo-access">
            <p>Acceso demo administrador</p>
            <span>admin@borkin.com / admin123</span>
          </div>
        </div>

        <div className="home-card">
          <div className="home-card-header">
            <span className="status-dot"></span>
            <p>Agenda del día</p>
          </div>

          <div className="fake-appointment">
            <div>
              <strong>Corte de pelo</strong>
              <span>Cliente: Mateo</span>
            </div>
            <p>10:00</p>
          </div>

          <div className="fake-appointment">
            <div>
              <strong>Barba</strong>
              <span>Cliente: Juan</span>
            </div>
            <p>11:30</p>
          </div>

          <div className="fake-appointment">
            <div>
              <strong>Corte + barba</strong>
              <span>Cliente: Lucas</span>
            </div>
            <p>15:00</p>
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="section-header centered">
          <p className="section-tag">Funcionalidades</p>
          <h2>Una solución completa para gestionar reservas</h2>
        </div>

        <div className="features-grid">
          <article className="feature-card">
            <h3>Reservas online</h3>
            <p>
              Los clientes pueden crear una cuenta, consultar servicios
              disponibles, seleccionar fecha y horario, y reservar su turno de
              forma rápida.
            </p>
          </article>

          <article className="feature-card">
            <h3>Panel administrativo</h3>
            <p>
              El administrador puede gestionar servicios, visualizar reservas,
              filtrar turnos y actualizar el estado de cada atención.
            </p>
          </article>

          <article className="feature-card">
            <h3>Reglas de disponibilidad</h3>
            <p>
              El sistema evita reservas duplicadas, valida horarios permitidos y
              controla que no se creen turnos en fechas pasadas.
            </p>
          </article>
        </div>
      </section>

      <section className="home-section">
        <div className="section-header centered">
          <p className="section-tag">Roles</p>
          <h2>Accesos diferenciados según el usuario</h2>
        </div>

        <div className="roles-grid">
          <article className="role-card">
            <h3>Cliente</h3>
            <ul>
              <li>Registro e inicio de sesión</li>
              <li>Consulta de servicios activos</li>
              <li>Reserva de nuevos turnos</li>
              <li>Visualización de sus reservas</li>
              <li>Cancelación de turnos propios</li>
            </ul>
          </article>

          <article className="role-card">
            <h3>Administrador</h3>
            <ul>
              <li>Gestión de servicios</li>
              <li>Activación y desactivación de servicios</li>
              <li>Visualización general de reservas</li>
              <li>Filtros por fecha y estado</li>
              <li>Actualización de estados de turnos</li>
            </ul>
          </article>
        </div>
      </section>

      <section className="home-cta">
        <p className="section-tag">Proyecto fullstack</p>

        <h2>Desarrollado con React, Node.js, Express y PostgreSQL</h2>

        <p>
          El proyecto integra autenticación con JWT, roles de usuario,
          validaciones de negocio, rutas protegidas, consultas SQL y persistencia
          en una base de datos relacional.
        </p>

        <div className="home-buttons">
          <Link to="/login" className="btn btn-primary">
            Probar sistema
          </Link>

          <Link to="/register" className="btn btn-secondary">
            Crear cuenta cliente
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Home;