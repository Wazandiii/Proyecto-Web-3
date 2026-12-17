import { Outlet } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import Sidebar from './Sidebar';

export default function AppLayout() {
  const { errorApi, cerrarError } = useApp();
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main">
        {errorApi && (
          <div className="alert alert-danger d-flex justify-content-between align-items-start gap-3" role="alert">
            <span>{errorApi}</span>
            <button type="button" className="btn-close" aria-label="Cerrar aviso" onClick={cerrarError} />
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
