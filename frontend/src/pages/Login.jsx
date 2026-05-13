import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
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

    const handleLogin = async (e) => {
    e.preventDefault();

    try {
        setLoading(true);
        setMessage("");

        const response = await api.post("/auth/login", formData);

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

    if (response.data.user.role === "admin") {
        navigate("/admin");
    } else {
        navigate("/client");
    }
    } catch (error) {
        setMessage(
        error.response?.data?.message || "Error al iniciar sesión"
    );
    } finally {
        setLoading(false);
    }
};

return (
    <main className="auth-page">
        <section className="auth-card">
            <p className="section-tag">Acceso</p>
            <h1>Iniciar sesión</h1>

            <p className="auth-description">
                Ingresá con tu cuenta para gestionar o reservar turnos.
            </p>

        <form onSubmit={handleLogin} className="form">
            <div className="form-group">
                <label>Email</label>
                <input
                    type="email"
                    name="email"
                    placeholder="admin@borkin.com"
                    value={formData.email}
                    onChange={handleChange}
                />
            </div>

            <div className="form-group">
                <label>Contraseña</label>
                <input
                    type="password"
                    name="password"
                    placeholder="admin123"
                    value={formData.password}
                    onChange={handleChange}
                />
            </div>

            {message && <p className="error-message">{message}</p>}

            <button className="btn btn-primary full-btn" disabled={loading}>
                {loading ? "Ingresando..." : "Ingresar"}
            </button>
        </form>

            <p className="auth-footer">
                ¿No tenés cuenta? <Link to="/register">Registrate</Link>
            </p>

            <div className="demo-box">
                <p>Usuario admin de prueba:</p>
                <span>admin@borkin.com / admin123</span>
            </div>
        </section>
    </main>
);
}

export default Login;