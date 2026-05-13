import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
});

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

const handleChange = (e) => {
    setFormData({
        ...formData,
        [e.target.name]: e.target.value,
    });
};

const handleRegister = async (e) => {
    e.preventDefault();

    try {
        setLoading(true);
        setMessage("");

        const response = await api.post("/auth/register", formData);

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        navigate("/client");
    } catch (error) {
        setMessage(
        error.response?.data?.message || "Error al registrarse"
    );
    } finally {
        setLoading(false);
    }
};

return (
    <main className="auth-page">
        <section className="auth-card">
            <p className="section-tag">Nueva cuenta</p>
            <h1>Crear cuenta</h1>

            <p className="auth-description">
                Registrate como cliente para reservar y consultar tus turnos.
            </p>

        <form onSubmit={handleRegister} className="form">
            <div className="form-group">
                <label>Nombre</label>
                <input
                    type="text"
                    name="name"
                    placeholder="Mateo Borrero"
                    value={formData.name}
                    onChange={handleChange}
                />
            </div>

            <div className="form-group">
                <label>Email</label>
                <input
                    type="email"
                    name="email"
                    placeholder="cliente@email.com"
                    value={formData.email}
                    onChange={handleChange}
                />
            </div>

            <div className="form-group">
                <label>Contraseña</label>
                <input
                    type="password"
                    name="password"
                    placeholder="Mínimo 6 caracteres"
                    value={formData.password}
                    onChange={handleChange}
                />
            </div>

            {message && <p className="error-message">{message}</p>}

            <button className="btn btn-primary full-btn" disabled={loading}>
                {loading ? "Creando cuenta..." : "Registrarme"}
            </button>
        </form>

            <p className="auth-footer">
                ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
            </p>
        </section>
    </main>
);
}

export default Register;