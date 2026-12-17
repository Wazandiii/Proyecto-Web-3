// Contexto de datos: guarda lo que llega de la API (usuarios, avisos, parámetros) y la sesión.
// Un "contexto" de React es como una bolsa de datos compartida: cualquier pantalla dentro de
// <UsuariosProvider> puede leerla con useUsuarios() sin tener que pasarla de componente en componente.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { parametrosIniciales } from '../data/mock';
import { Usuario } from '../models/Usuario';
import { api, fijarToken } from '../services/api';

const UsuariosContext = createContext(null);
export const useUsuarios = () => useContext(UsuariosContext);

// Nombre de la clave donde se guarda el token en sessionStorage (dura mientras la pestaña esté abierta).
const CLAVE_TOKEN = 'gw_token';
// Lee el token guardado. Si el navegador bloquea el almacenamiento, devuelve null sin romper la app.
const leerToken = () => {
  try { return sessionStorage.getItem(CLAVE_TOKEN); } catch { return null; }
};

// Datos que vienen de MySQL a través de la API: la lista de Usuario (cada uno con su vector `horarios`),
// los avisos del usuario y los parámetros. También guarda la sesión (token).
export function UsuariosProvider({ children }) {
  // Al arrancar, si hay un token guardado de una sesión anterior, se reutiliza.
  const [token, setToken] = useState(() => {
    const t = leerToken();
    fijarToken(t);
    return t;
  });
  const [sesionId, setSesionId] = useState(null);          // id de la persona que inició sesión
  const [usuarios, setUsuarios] = useState([]);            // lista de Usuario
  const [avisos, setAvisos] = useState([]);                // avisos del empleado
  const [parametros, setParametros] = useState(parametrosIniciales);
  const [cargando, setCargando] = useState(Boolean(token)); // true mientras se recupera la sesión al recargar
  const [errorApi, setErrorApi] = useState('');            // mensaje de error para mostrar en pantalla

  // Guarda (o borra, si t es null) el token tanto en memoria como en sessionStorage.
  const guardarToken = (t) => {
    fijarToken(t);
    setToken(t);
    try { t ? sessionStorage.setItem(CLAVE_TOKEN, t) : sessionStorage.removeItem(CLAVE_TOKEN); } catch { /* sin almacenamiento */ }
  };

  // Cierra la sesión y limpia todos los datos de la pantalla.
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
    setUsuarios(e.usuarios.map((u) => Usuario.desdeJSON(u))); // se convierten en objetos Usuario
    setAvisos(e.avisos);
    setParametros(e.parametros);
  }, []);

  // Si había una sesión abierta (recarga de la página), recupera los datos.
  // Si el token ya no sirve (401), cierra sesión.
  useEffect(() => {
    if (!token) return;
    cargar()
      .catch((e) => { if (e.estado === 401) cerrarSesion(); else setErrorApi(e.message); })
      .finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // [] = solo se ejecuta una vez, al montar

  const value = {
    token, sesionId, usuarios, avisos, setAvisos, parametros, setParametros, cargando, errorApi, setErrorApi, cargar, cerrarSesion,

    // Inicia sesión: pide el token al servidor, lo guarda y carga los datos.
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
    // Si hay errores por campo (e.errores), se devuelven para mostrarlos junto a cada input.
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

