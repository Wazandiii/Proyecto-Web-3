// Pantalla de inicio de sesión. Pide nombre y contraseña, y muestra cuentas de prueba para rellenar rápido.
import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/Logo_Garden_inv.png';

// Cuentas de demostración (botones "toca para rellenar").
const PRUEBAS = [
  { rol: 'Administrador', usuario: 'Admin', clave: '123456' },
  { rol: 'Usuario', usuario: 'Juan', clave: '654321' },
];

export default function LoginPage() {
  const { usuario, iniciarSesion } = useAuth();
  // Si venimos del registro, el nombre llega en `state` y se rellena solo.
  const { state } = useLocation();
  const [nombre, setNombre] = useState(state?.registrado ?? '');
  const [clave, setClave] = useState('');
  const [ver, setVer] = useState(false);          // mostrar u ocultar la contraseña
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Si ya hay sesión, no tiene sentido mostrar el login: va directo a Horarios.
  if (usuario) return <Navigate to="/horarios" replace />;

  // Envía el formulario. preventDefault evita que la página se recargue.
  const enviar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    const r = await iniciarSesion(nombre, clave);
    setEnviando(false);
    if (!r.ok) setError(r.error);
  };

  return (
    <div className="login-shell">
      <div className="login-aside">
        <img src={logo} alt="Logo Garden Wall" className="brand-log" />
        <span className="brand-name">Garden Wall</span>
        <p>Gestor de horarios</p>
      </div>

      <div className="login-main">
        <form className="login-form" onSubmit={enviar}>
          <h1 className="page-title">Iniciar sesión</h1>
          <p className="page-lead mb-4">Entra con tu nombre y contraseña para ver y pedir tus horarios.</p>

          {state?.registrado && (
            <div className="alert alert-success py-2" role="status">Cuenta creada. Ya puedes iniciar sesión.</div>
          )}
          {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}

          {/* Al escribir se borra el error anterior, para no confundir al usuario. */}
          <label htmlFor="nombre" className="form-label">Nombre</label>
          <input id="nombre" className="form-control mb-3" autoComplete="username" value={nombre} onChange={(e) => { setNombre(e.target.value); setError(''); }} />

          <label htmlFor="clave" className="form-label">Contraseña</label>
          <div className="input-group mb-4">
            <input id="clave" type={ver ? 'text' : 'password'} className="form-control" autoComplete="current-password" value={clave} onChange={(e) => { setClave(e.target.value); setError(''); }} />
            <button type="button" className="btn btn-outline-primary" aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setVer(!ver)}>
              <i className={`bi ${ver ? 'bi-eye-slash' : 'bi-eye'}`} />
            </button>
          </div>

          {/* El botón se desactiva si faltan datos o mientras se envía. */}
          <button type="submit" className="btn btn-primary w-100" disabled={!nombre.trim() || !clave || enviando}>{enviando ? 'Entrando…' : 'Iniciar sesión'}</button>

          <p className="text-center mt-3 mb-0 small">
            ¿Aún no tienes cuenta? <Link to="/registro">Regístrate</Link>
          </p>

          <div className="pruebas">
            <small className="text-muted d-block mb-2">Cuentas de prueba (toca para rellenar)</small>
            {PRUEBAS.map((p) => (
              <button key={p.usuario} type="button" className="prueba" onClick={() => { setNombre(p.usuario); setClave(p.clave); setError(''); }}>
                <span className="fw-semibold">{p.rol}</span>
                <span className="text-muted">{p.usuario} / {p.clave}</span>
              </button>
            ))}
          </div>
        </form>
      </div>
    </div>
  );
}

