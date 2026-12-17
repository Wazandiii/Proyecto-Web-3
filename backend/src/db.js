// Herramientas para hablar con MySQL.
import mysql from 'mysql2/promise';
import { config } from './config.js';

// Crea el pool de conexiones. Hasta 10 conexiones al mismo tiempo; si todas están ocupadas, la petición espera.
export const crearPool = (db = config.db) =>
  mysql.createPool({ ...db, waitForConnections: true, connectionLimit: 10, charset: 'utf8mb4' });

// Ejecuta `fn(conexion)` dentro de una transacción. Bloquea la fila de parámetros para que dos
// peticiones no validen y guarden horarios a la vez (evita cruces por carrera).
// Transacción = todo se guarda junto o nada se guarda. "Carrera" = dos personas guardando al mismo tiempo.
export async function conBloqueo(pool, fn) {
  const conn = await pool.getConnection();   // toma una conexión del pool
  try {
    await conn.beginTransaction();            // inicia la transacción
    // FOR UPDATE bloquea la fila 1 de parámetros: las demás peticiones deben esperar a que termine esta.
    await conn.query('SELECT id FROM parametros WHERE id = 1 FOR UPDATE');
    const resultado = await fn(conn);         // aquí se hacen las validaciones y los cambios
    await conn.commit();                      // confirma los cambios
    return resultado;
  } catch (e) {
    await conn.rollback();                    // si algo falló, deshace todo
    throw e;
  } finally {
    conn.release();                           // devuelve la conexión al pool (siempre, haya error o no)
  }
}

