import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import logo from '../../assets/Logo_Garden_inv.png';

const ENLACES = [
  { to: '/participantes', icono: 'bi-people', texto: 'Participantes', roles: ['admin'] },
  { to: '/horarios', icono: 'bi-calendar-week', texto: 'Horarios', roles: ['admin', 'usuario'] },
  { to: '/resultados', icono: 'bi-cup-hot', texto: 'Resultados', roles: ['admin'] },
];

export default function Sidebar() {
  const { usuario, esAdmin, cerrarSesion } = useAuth();
  const { participantes } = useApp();
  const nombre = esAdmin
    ? 'Administrador'
    : participantes.find((p) => p.id === usuario.participanteId)?.nombre ?? usuario.usuario;

  return (
    <aside className="sidebar">
      <div className="brand">
        <img src={logo} alt="Logo Garden Wall" className="brand-logo" />
        <div className="brand-text">
          <span className="brand-name">Garden Wall </span>
          <span className="brand-sub">Gestor de horarios</span>
        </div>
      </div>
      <nav className="side-nav" aria-label="Módulos">
        {ENLACES.filter((e) => e.roles.includes(usuario.rol)).map((e) => (
          <NavLink key={e.to} to={e.to} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
            <i className={`bi ${e.icono}`} />
            <span>{e.texto}</span>
          </NavLink>
        ))}
      </nav>

      <div className="side-user">
        <div className="side-user-info">
          <span className="fw-semibold">{nombre}</span>
          <small>{esAdmin ? 'Administrador' : 'Usuario'}</small>
        </div>
        <button type="button" className="btn-salir" onClick={cerrarSesion}>
          <i className="bi bi-box-arrow-right" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}
