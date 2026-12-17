// "Repositorio": aquí están todas las consultas SQL a MySQL.
// Las demás partes del backend nunca escriben SQL directamente; piden datos a este archivo.
// Los datos de la base llegan en formato "fila" (snake_case) y aquí se convierten a objetos del modelo (camelCase).
import { Usuario } from '../../src/models/Usuario.js';

// MySQL guarda la hora como "08:00:00"; aquí la dejamos como "08:00".
const hhmm = (t) => (t ? String(t).slice(0, 5) : null);

// Convierte una fila de la tabla horarios en un objeto Horario.
// Si el horario fue modificado por el admin, guarda también cómo era antes (cambio.original).
const filaAHorario = (f) => ({
  id: f.id,
  participanteId: f.usuario_id,
  dia: f.dia,
  inicio: hhmm(f.inicio),
  fin: hhmm(f.fin),
  estado: f.estado,
  cambio:
    f.cambio_tipo === 'editado'
      ? { tipo: 'editado', original: { dia: f.original_dia, inicio: hhmm(f.original_inicio), fin: hhmm(f.original_fin) } }
      : f.cambio_tipo === 'agregado' ? { tipo: 'agregado' } : null,
});

// Convierte una fila de usuarios (y su lista de horarios) en un objeto Usuario.
const filaAUsuario = (f, horarios = []) =>
  new Usuario({
    id: f.id, usuario: f.usuario, rol: f.rol, nombre: f.nombre,
    apellidoPaterno: f.apellido_paterno, apellidoMaterno: f.apellido_materno,
    telefono: f.telefono, correo: f.correo, color: f.color, incluido: Boolean(f.incluido),
    horarios,
  });

// ---- Usuarios ----

// Trae a todos los usuarios con su vector de horarios. Hace dos consultas y las une en memoria:
// una para usuarios y otra para horarios, agrupando estos últimos por usuario.
export async function cargarUsuarios(db) {
  const [us] = await db.query('SELECT * FROM usuarios ORDER BY id');
  const [hs] = await db.query('SELECT * FROM horarios ORDER BY id');
  const porUsuario = new Map();
  hs.forEach((h) => {
    if (!porUsuario.has(h.usuario_id)) porUsuario.set(h.usuario_id, []);
    porUsuario.get(h.usuario_id).push(filaAHorario(h));
  });
  return us.map((u) => filaAUsuario(u, porUsuario.get(u.id) ?? []));
}

// Trae un usuario por su id, con sus horarios. Devuelve null si no existe.
export async function usuarioPorId(db, id) {
  const [[u]] = await db.query('SELECT * FROM usuarios WHERE id = ?', [id]);
  if (!u) return null;
  const [hs] = await db.query('SELECT * FROM horarios WHERE usuario_id = ? ORDER BY id', [id]);
  return filaAUsuario(u, hs.map(filaAHorario));
}

// Fila cruda (incluye clave_hash) para validar el inicio de sesión.
export async function filaPorNombre(db, usuario) {
  const [[f]] = await db.query('SELECT * FROM usuarios WHERE usuario = ?', [usuario]);
  return f ?? null;
}

// Cuenta cuántos empleados hay (sin contar al administrador). Se usa para elegir el color de cada nuevo.
export async function contarParticipantes(db) {
  const [[{ n }]] = await db.query("SELECT COUNT(*) AS n FROM usuarios WHERE rol = 'usuario'");
  return n;
}

// Inserta un usuario nuevo y devuelve su id generado por MySQL.
export async function crearUsuario(db, d) {
  const [r] = await db.query(
    `INSERT INTO usuarios (id, usuario, clave_hash, rol, nombre, apellido_paterno, apellido_materno, telefono, correo, color, incluido)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [d.id ?? null, d.usuario, d.claveHash, d.rol ?? 'usuario', d.nombre, d.apellidoPaterno ?? '', d.apellidoMaterno ?? '',
      d.telefono ?? '', d.correo ?? '', d.color, d.incluido === false ? 0 : 1]
  );
  return r.insertId;
}

// Borra un usuario. Sus horarios y avisos se borran solos gracias a "ON DELETE CASCADE" en la base de datos.
export const borrarUsuario = (db, id) => db.query('DELETE FROM usuarios WHERE id = ?', [id]);

// Cambia el color y/o si el usuario está incluido. Solo actualiza lo que viene con valor.
export async function actualizarUsuario(db, id, { color, incluido }) {
  if (color !== undefined) await db.query('UPDATE usuarios SET color = ? WHERE id = ?', [color, id]);
  if (incluido !== undefined) await db.query('UPDATE usuarios SET incluido = ? WHERE id = ?', [incluido ? 1 : 0, id]);
}

// ---- Horarios ----

// Trae un horario por su id. Devuelve null si no existe.
export async function horarioPorId(db, id) {
  const [[f]] = await db.query('SELECT * FROM horarios WHERE id = ?', [id]);
  return f ? filaAHorario(f) : null;
}

// Inserta un horario nuevo. Guarda también el tipo de cambio ("agregado" o null).
export async function insertarHorario(db, h) {
  const [r] = await db.query(
    `INSERT INTO horarios (id, usuario_id, dia, inicio, fin, estado, cambio_tipo, original_dia, original_inicio, original_fin)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [h.id ?? null, h.usuarioId, h.dia, h.inicio, h.fin, h.estado, h.cambio?.tipo ?? null,
      h.cambio?.original?.dia ?? null, h.cambio?.original?.inicio ?? null, h.cambio?.original?.fin ?? null]
  );
  return r.insertId;
}

// Cambia día y horas de un horario y marca como "editado", guardando cómo era antes en original_*.
export const moverHorario = (db, id, { dia, inicio, fin }, original) =>
  db.query(
    `UPDATE horarios SET dia = ?, inicio = ?, fin = ?, cambio_tipo = 'editado',
       original_dia = ?, original_inicio = ?, original_fin = ? WHERE id = ?`,
    [dia, inicio, fin, original.dia, original.inicio, original.fin, id]
  );

// Pasa un horario de "esperando" a "trabajando" (el administrador lo aceptó).
export const aceptarHorario = (db, id) => db.query("UPDATE horarios SET estado = 'trabajando' WHERE id = ?", [id]);
// Borra un horario.
export const borrarHorario = (db, id) => db.query('DELETE FROM horarios WHERE id = ?', [id]);

// ---- Avisos ----
// Avisos = mensajes que ve cada empleado (ej. "El administrador cambió tu horario...").

// Crea un aviso para un empleado.
export const crearAviso = (db, usuarioId, texto) =>
  db.query('INSERT INTO avisos (usuario_id, texto) VALUES (?, ?)', [usuarioId, texto]);

// Devuelve los avisos de un empleado, en orden de creación.
export async function avisosDe(db, usuarioId) {
  const [fs] = await db.query('SELECT * FROM avisos WHERE usuario_id = ? ORDER BY id', [usuarioId]);
  return fs.map((a) => ({ id: a.id, participanteId: a.usuario_id, texto: a.texto, visto: Boolean(a.visto) }));
}

// Marca todos los avisos de un empleado como vistos.
export const marcarAvisosVistos = (db, usuarioId) => db.query('UPDATE avisos SET visto = 1 WHERE usuario_id = ?', [usuarioId]);

// ---- Parámetros ----
// Parámetros = configuración general: rango de horas, días de trabajo y duración mínima de un turno.
// Solo existe una fila (id = 1).

// Lee la configuración y la convierte al formato del frontend (días como lista de números).
export async function leerParametros(db) {
  const [[p]] = await db.query('SELECT * FROM parametros WHERE id = 1');
  return {
    inicio: hhmm(p.inicio),
    fin: hhmm(p.fin),
    dias: p.dias ? p.dias.split(',').map(Number) : [],
    duracionMin: p.duracion_min,
  };
}

// Guarda la configuración. Los días se guardan como texto separado por comas: "1,2,3,4,5".
export const guardarParametros = (db, p) =>
  db.query('UPDATE parametros SET inicio = ?, fin = ?, dias = ?, duracion_min = ? WHERE id = 1',
    [p.inicio, p.fin, p.dias.join(','), p.duracionMin]);

