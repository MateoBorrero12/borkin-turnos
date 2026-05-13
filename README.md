# Borkin Turnos

Borkin Turnos es una aplicación fullstack para la gestión de turnos y reservas online.  
El sistema permite que clientes puedan registrarse, iniciar sesión, consultar servicios disponibles y reservar turnos. También incluye un panel de administración para gestionar servicios, visualizar reservas, filtrar turnos y actualizar sus estados.

Este proyecto fue desarrollado como parte de mi portfolio profesional para demostrar conocimientos en frontend, backend, autenticación, roles, bases de datos relacionales y lógica de reservas.

---

## Tecnologías utilizadas

### Frontend

- React
- Vite
- JavaScript
- CSS
- React Router DOM
- Axios

### Backend

- Node.js
- Express
- PostgreSQL
- node-postgres / pg
- JWT
- bcrypt
- dotenv
- cors

### Deploy

- Vercel para frontend
- Render para backend
- Neon para base de datos PostgreSQL

---

## Funcionalidades principales

### Autenticación

- Registro de usuarios
- Login
- Contraseñas encriptadas con bcrypt
- Autenticación mediante JWT
- Persistencia de sesión con localStorage
- Rutas protegidas según rol

### Roles

El sistema cuenta con dos roles principales:

#### Cliente

- Crear cuenta
- Iniciar sesión
- Ver servicios activos
- Reservar turnos
- Ver sus propios turnos
- Cancelar turnos propios

#### Administrador

- Iniciar sesión
- Crear servicios
- Editar servicios
- Activar o desactivar servicios
- Ver todos los turnos registrados
- Filtrar turnos por fecha
- Filtrar turnos por estado
- Cambiar estado de los turnos

---

## Lógica de reservas

El sistema implementa reglas de negocio para evitar errores en la reserva de turnos:

- No permite reservar turnos en fechas pasadas.
- No permite horarios fuera del rango laboral.
- No permite formatos de fecha u hora inválidos.
- Solo permite turnos cada 30 minutos.
- Evita reservas duplicadas en la misma fecha y horario.
- Un horario cancelado o finalizado puede volver a reservarse.
- Un horario pendiente o confirmado queda bloqueado.

---

## Estados de los turnos

Los turnos pueden tener los siguientes estados:

- pendiente
- confirmado
- cancelado
- finalizado

Cuando un cliente reserva un turno, el estado inicial es `pendiente`.

---

## Estructura del proyecto

```txt
borkin-turnos/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── db/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── index.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── .env
│
└── README.md