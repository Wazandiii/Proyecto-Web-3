import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { parametrosIniciales } from '../data/mock';
import { Usuario } from '../models/Usuario';
import { api, fijarToken } from '../services/api';

const UsuariosContext = createContext(null);
export const useUsuarios = () => useContext(UsuariosContext);

const CLAVE_TOKEN = 'gw_token';
const leerToken = () => {
  try { return sessionStorage.getItem(CLAVE_TOKEN); } catch { return null; }
};

// Datos que vienen de MySQL a través de la API: la lista de Usuario (cada uno con su vector `horarios`),
// los avisos del usuario y los parámetros. También guarda la sesión (token).
export function UsuariosProvider({ children }) {
  const [token, setToken] = useState(() => {
    const t = leerToken();
    fijarToken(t);
    return t;
  });
  const [sesionId, setSesionId] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [avisos, setAvisos] = useState([]);
  const [parametros, setParametros] = useState(parametrosIniciales);
  const [cargando, setCargando] = useState(Boolean(token));
  const [errorApi, setErrorApi] = useState('');

  const guardarToken = (t) => {
    fijarToken(t);
    setToken(t);
    try { t ? sessionStorage.setItem(CLAVE_TOKEN, t) : sessionStorage.removeItem(CLAVE_TOKEN); } catch { /* sin almacenamiento */ }
  };

  const cerrarSesion = useCallback(() => {
    guardarToken(null);
    setSesionId(null);
    setUsuarios([]);
    setAvisos([]);
    setErrorApi('');
  }, []);

  // Vuelve a pedir todo al servidor (la base de datos es la fuente de verdad).
  const cargar = useCallback(async () => {
    const e = await api.estado();
    setSesionId(e.yo);
    setUsuarios(e.usuarios.map((u) => Usuario.desdeJSON(u)));
    setAvisos(e.avisos);
    setParametros(e.parametros);
  }, []);

  // Si había una sesión abierta (recarga de la página), recupera los datos.
  useEffect(() => {
    if (!token) return;
    cargar()
      .catch((e) => { if (e.estado === 401) cerrarSesion(); else setErrorApi(e.message); })
      .finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = {
    token, sesionId, usuarios, avisos, setAvisos, parametros, setParametros, cargando, errorApi, setErrorApi, cargar, cerrarSesion,

    iniciarSesion: async (nombre, clave) => {
      try {
        const r = await api.login(nombre.trim(), clave);
        guardarToken(r.token);
        await cargar();
        return { ok: true };
      } catch (e) {
        guardarToken(null);
        return { ok: false, error: e.message };
      }
    },

    // `datos`: nombre, apellidoPaterno, apellidoMaterno, telefono, correo y clave.
    registrar: async (datos) => {
      try {
        await api.registro(datos);
        return { ok: true };
      } catch (e) {
        return { ok: false, error: e.message, errores: e.errores ?? {} };
      }
    },
  };

  return <UsuariosContext.Provider value={value}>{children}</UsuariosContext.Provider>;
}
