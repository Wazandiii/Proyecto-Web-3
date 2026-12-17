// Punto de entrada del backend: es el archivo que se ejecuta con `npm start`.
// Su trabajo es: 1) crear la conexión con MySQL, 2) comprobar que funciona, 3) levantar el servidor web.
import { crearApp } from './app.js';
import { config } from './config.js';
import { crearPool } from './db.js';


// Pool = grupo de conexiones abiertas a MySQL que se reutilizan (más rápido que abrir una por petición).
const pool = crearPool();
// Prueba rápida: si MySQL no responde (XAMPP apagado, contraseña mal, base inexistente), se avisa y se cierra.
try {
  await pool.query('SELECT 1');
} catch (e) {
  console.error(`No se pudo conectar a MySQL (${config.db.host}:${config.db.port}, base "${config.db.database}"): ${e.code ?? e.message}`);
  process.exit(1);
}
// Advertencia de seguridad: la clave JWT por defecto es pública, así que hay que cambiarla antes de publicar.
if (config.jwtSecreto === 'clave-de-desarrollo-cambiala') console.warn('Aviso: usa un JWT_SECRET propio en backend/.env antes de publicar.');

// Crea la aplicación Express y la deja escuchando peticiones en el puerto configurado (3001 por defecto).
crearApp(pool).listen(config.puerto, () => console.log(`API de Garden Wall en http://localhost:${config.puerto}/api`));


