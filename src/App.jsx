// Componente raíz: define las rutas (qué pantalla se muestra según la dirección) y envuelve la app
// con los "contextos" que comparten datos entre pantallas (usuarios, sesión y configuración).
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
    // Los proveedores (Provider) ponen los datos a disposición de todas las pantallas de dentro.
    <UsuariosProvider>
    <AuthProvider>
      <AppProvider>
        {/* HashRouter usa la parte "#" de la dirección (ej. /#/horarios), así no hace falta configurar el servidor */}
        <HashRouter>
          <Routes>
            {/* Rutas públicas */}
            <Route path="login" element={<LoginPage />} />
            <Route path="registro" element={<RegistroPage />} />

            {/* Cualquier usuario con sesión */}
            <Route element={<RutaProtegida />}>
              {/* AppLayout pone el menú lateral alrededor de cada pantalla */}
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

            {/* Cualquier dirección desconocida lleva a horarios */}
            <Route path="*" element={<Navigate to="/horarios" replace />} />
          </Routes>
        </HashRouter>
      </AppProvider>
    </AuthProvider>
    </UsuariosProvider>
  );
}

