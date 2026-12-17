// Configura la aplicación Express: middlewares, rutas y manejo de errores.
// Un "middleware" es una función que revisa o modifica cada petición antes de llegar a la ruta final.
import cors from 'cors';
import express from 'express';
import { config } from './config.js';
import { ErrorApi } from './errores.js';
import { crearRutas } from './rutas.js';

// Recibe el pool de MySQL y devuelve la app lista (así se puede probar sin levantar el servidor real).
export function crearApp(db) {
  const app = express();
  // CORS: permite que el frontend (otro puerto, ej. 5173) pueda llamar a esta API desde el navegador.
  app.use(cors({ origin: config.origen }));
  // Convierte el cuerpo de cada petición (JSON) en un objeto de JavaScript. Limita su tamaño a 50 KB.
  app.use(express.json({ limit: '50kb' }));

  // Ruta de prueba: si responde { ok: true }, la API está viva.
  app.get('/api/salud', (_req, res) => res.json({ ok: true }));
  // Todas las rutas de la aplicación cuelgan de /api (ver rutas.js).
  app.use('/api', crearRutas(db));
  // Si ninguna ruta respondió, se responde 404 ("no encontrada").
  app.use('/api', (_req, _res, next) => next(new ErrorApi(404, 'Ruta no encontrada.')));

  // Manejador de errores central: cualquier error pasa aquí y se convierte en una respuesta JSON.
  app.use((err, _req, res, _next) => {
    // Errores "esperados" (validaciones, permisos, etc.) se envían con su código y mensaje.
    if (err instanceof ErrorApi) return res.status(err.estado).json({ error: err.message, errores: err.errores });
    // JSON mal escrito por el frontend.
    if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'El cuerpo de la petición no es JSON válido.' });
    // Errores inesperados: se registran en consola y al cliente solo se le dice algo genérico (no se filtran detalles internos).
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  });
  return app;
}

