import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="logo">
          Borkin Turnos
        </Link>

        <nav className="nav-links">
          <Link to="/">Inicio</Link>

          {user?.role === "admin" && <Link to="/admin">Panel admin</Link>}

          {user?.role === "cliente" && <Link to="/client">Mis turnos</Link>}

          {user ? (
            <>
              <span className="user-pill">{user.name}</span>

              <button className="btn btn-secondary" onClick={handleLogout}>
                Salir
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>

              <Link to="/register" className="btn btn-primary">
                Registrarse
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;