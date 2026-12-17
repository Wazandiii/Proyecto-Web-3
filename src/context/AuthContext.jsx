// Contexto de sesión: una vista sencilla sobre UsuariosContext que dice quién está conectado
// y si es administrador. Las pantallas usan useAuth() para esto.
import { createContext, useContext } from 'react';
import { useUsuarios } from './UsuariosContext';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// Vista de la sesión sobre los datos de UsuariosContext.
export function AuthProvider({ children }) {
  const { usuarios, sesionId, cargando, iniciarSesion, cerrarSesion, registrar } = useUsuarios();

  // La persona conectada (o null si nadie ha iniciado sesión).
  const usuario = usuarios.find((u) => u.id === sesionId) ?? null;

  const value = {
    usuario,
    esAdmin: Boolean(usuario?.esAdmin),
    cargando, // true mientras se recupera una sesión abierta
    iniciarSesion, // async -> { ok, error }
    cerrarSesion,
    registrarUsuario: registrar, // async -> { ok, error, errores }
    // El Usuario con sus datos (para que el administrador los consulte) o null.
    cuentaDe: (id) => usuarios.find((u) => u.id === id) ?? null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

