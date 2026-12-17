// "Guardia" de rutas: deja pasar solo a quien tiene sesión (y, si se indican, a los roles permitidos).
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Sin sesión -> /login. Con roles, solo entran los roles indicados.
// <Outlet /> muestra la pantalla hija que corresponda a la ruta.
export default function RutaProtegida({ roles }) {
  const { usuario, cargando } = useAuth();
  if (cargando) return <p className="text-center text-muted py-5" role="status">Cargando…</p>;
  if (!usuario) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/horarios" replace />;
  return <Outlet />;
}

