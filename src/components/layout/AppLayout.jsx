// Estructura general de las pantallas internas: menú lateral a la izquierda y contenido a la derecha.
import { Outlet } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import Sidebar from './Sidebar';

export default function AppLayout() {
  const { errorApi, cerrarError } = useApp();
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main">
        {/* Si hubo un error del servidor, se muestra arriba con un botón para cerrarlo. */}
        {errorApi && (
          <div className="alert alert-danger d-flex justify-content-between align-items-start gap-3" role="alert">
            <span>{errorApi}</span>
            <button type="button" className="btn-close" aria-label="Cerrar aviso" onClick={cerrarError} />
          </div>
        )}
        {/* Aquí aparece la pantalla de la ruta actual (Horarios, Participantes o Resultados). */}
        <Outlet />
      </main>
    </div>
  );
}

