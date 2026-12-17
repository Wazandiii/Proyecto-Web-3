// Cliente de la API (backend/). Es el único lugar del frontend que hace peticiones al servidor.
// En desarrollo Vite redirige /api a http://127.0.0.1:3001 (ver vite.config.js).
// VITE_API_URL permite cambiar la dirección de la API (por ejemplo, en producción).
const BASE = import.meta.env.VITE_API_URL ?? '/api';

// Error que puede lanzar cualquier llamada: lleva el código HTTP, el mensaje y los errores por campo.
export class ErrorApi extends Error {
  constructor(estado, mensaje, errores) {
    super(mensaje);
    this.estado = estado;
    this.errores = errores;
  }
}

// Token de sesión. Lo fija AuthContext después del inicio de sesión y se manda en cada petición.
let token = null;
export const fijarToken = (t) => { token = t; };

// Función interna que hace cualquier petición HTTP y convierte la respuesta en datos o en error.
async function pedir(metodo, ruta, cuerpo) {
  let res;
  try {
    res = await fetch(BASE + ruta, {
      method: metodo,
      // Si hay datos, avisamos que son JSON; si hay token, lo enviamos como "Bearer <token>".
      headers: { ...(cuerpo !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    // Si ni siquiera hay respuesta, el servidor no está encendido o no es alcanzable.
    throw new ErrorApi(0, 'No se pudo conectar con el servidor. Revisa que MySQL esté encendido en XAMPP y que el backend esté corriendo (npm start en la carpeta backend).');
  }
  const datos = await res.json().catch(() => null);
  if (!res.ok) throw new ErrorApi(res.status, datos?.error ?? `Error ${res.status}`, datos?.errores);
  return datos;
}

// Lista de funciones que usa el resto de la aplicación. Cada una corresponde a una ruta del backend.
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

