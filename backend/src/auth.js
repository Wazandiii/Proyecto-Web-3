// Seguridad: contraseñas cifradas y sesiones con token (JWT).
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { ErrorApi } from './errores.js';
import { usuarioPorId } from './repos.js';

// Convierte la contraseña en un hash irreversible (nunca se guarda la contraseña real en la base de datos).
export const hashClave = (clave) => bcrypt.hash(clave, 10);
// Compara una contraseña escrita con el hash guardado.
export const claveCorrecta = (clave, hash) => bcrypt.compare(clave, hash);
// Hash de relleno: así tarda lo mismo si el usuario no existe.
// (Evita que alguien descubra qué nombres existen midiendo el tiempo de respuesta.)
export const HASH_FALSO = bcrypt.hashSync('relleno-sin-usuario', 10);

// Crea el token de sesión con el id y el rol de la persona. Caduca según config.jwtExpira (8 h).
export const firmarToken = (usuario) =>
  jwt.sign({ id: usuario.id, rol: usuario.rol }, config.jwtSecreto, { expiresIn: config.jwtExpira });

// Middleware: exige sesión. Lee el header "Authorization: Bearer <token>", lo verifica
// y carga el usuario actual en req.usuario. Sin token válido, responde 401.
export const requiereSesion = (db) => async (req, _res, next) => {
  try {
    const cabecera = req.headers.authorization ?? '';
    const token = cabecera.startsWith('Bearer ') ? cabecera.slice(7) : null;
    if (!token) throw new ErrorApi(401, 'Inicia sesión para continuar.');
    let datos;
    try { datos = jwt.verify(token, config.jwtSecreto); } catch { throw new ErrorApi(401, 'Tu sesión venció. Inicia sesión de nuevo.'); }
    // Se vuelve a leer al usuario de la base de datos (no confiamos solo en lo que dice el token).
    const usuario = await usuarioPorId(db, datos.id);
    if (!usuario) throw new ErrorApi(401, 'Tu cuenta ya no existe.');
    req.usuario = usuario;
    next(); // pasa a la siguiente función
  } catch (e) { next(e); }
};

// Middleware: solo deja pasar al administrador. Debe usarse DESPUÉS de requiereSesion.
export const soloAdmin = (req, _res, next) =>
  next(req.usuario?.esAdmin ? undefined : new ErrorApi(403, 'Solo el administrador puede hacer esto.'));

