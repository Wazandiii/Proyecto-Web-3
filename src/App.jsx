import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { UsuariosProvider } from './context/UsuariosContext';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import RutaProtegida from './components/auth/RutaProtegida';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './modules/auth/LoginPage';
import RegistroPage from './modules/auth/RegistroPage';
import ParticipantesPage from './modules/participantes/ParticipantesPage';
import HorariosPage from './modules/horarios/HorariosPage';
import ResultadosPage from './modules/resultados/ResultadosPage';

export default function App() {
  return (
    <UsuariosProvider>
    <AuthProvider>
      <AppProvider>
        <HashRouter>
          <Routes>
            <Route path="login" element={<LoginPage />} />
            <Route path="registro" element={<RegistroPage />} />

            {/* Cualquier usuario con sesión */}
            <Route element={<RutaProtegida />}>
              <Route element={<AppLayout />}>
                <Route index element={<Navigate to="/horarios" replace />} />
                <Route path="horarios" element={<HorariosPage />} />
                {/* Parámetros ahora vive dentro de Resultados */}
                <Route path="parametros" element={<Navigate to="/resultados" replace />} />

                {/* Solo administrador */}
                <Route element={<RutaProtegida roles={['admin']} />}>
                  <Route path="participantes" element={<ParticipantesPage />} />
                  <Route path="resultados" element={<ResultadosPage />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/horarios" replace />} />
          </Routes>
        </HashRouter>
      </AppProvider>
    </AuthProvider>
    </UsuariosProvider>
  );
}
