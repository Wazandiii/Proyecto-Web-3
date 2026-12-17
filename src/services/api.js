// Cliente de la API (backend/). En desarrollo Vite redirige /api a http://127.0.0.1:3001 (ver vite.config.js).
const BASE = import.meta.env.VITE_API_URL ?? '/api';

export class ErrorApi extends Error {
  constructor(estado, mensaje, errores) {
    super(mensaje);
    this.estado = estado;
    this.errores = errores;
  }
}

let token = null;
export const fijarToken = (t) => { token = t; };

async function pedir(metodo, ruta, cuerpo) {
  let res;
  try {
    res = await fetch(BASE + ruta, {
      method: metodo,
      headers: { ...(cuerpo !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new ErrorApi(0, 'No se pudo conectar con el servidor. Revisa que MySQL esté encendido en XAMPP y que el backend esté corriendo (npm start en la carpeta backend).');
  }
  const datos = await res.json().catch(() => null);
  if (!res.ok) throw new ErrorApi(res.status, datos?.error ?? `Error ${res.status}`, datos?.errores);
  return datos;
}

export const api = {
  login: (usuario, clave) => pedir('POST', '/auth/login', { usuario, clave }),
  registro: (datos) => pedir('POST', '/auth/registro', datos),
  estado: () => pedir('GET', '/estado'),

  crearHorario: ({ usuarioId, dia, inicio, fin }) => pedir('POST', '/horarios', { usuarioId, dia, inicio, fin }),
  moverHorario: (id, { dia, inicio, fin }) => pedir('PUT', `/horarios/${id}`, { dia, inicio, fin }),
  quitarHorario: (id) => pedir('DELETE', `/horarios/${id}`),
  aceptarHorario: (id) => pedir('POST', `/horarios/${id}/aceptar`, {}),
  aceptarTodos: (usuarioId = null) => pedir('POST', '/horarios/aceptar-todos', { usuarioId }),

  editarUsuario: (id, cambios) => pedir('PATCH', `/usuarios/${id}`, cambios),
  quitarUsuario: (id) => pedir('DELETE', `/usuarios/${id}`),

  avisosVistos: () => pedir('POST', '/avisos/vistos', {}),
  guardarParametros: (p) => pedir('PUT', '/parametros', p),
};
