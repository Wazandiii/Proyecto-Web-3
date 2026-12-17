// Rutas de la API: aquí se define QUÉ pasa cuando el frontend llama a cada dirección.
// Ejemplo: POST /api/horarios  -> crea una solicitud de horario.
// Cada ruta suele seguir el mismo orden: 1) leer datos, 2) validar, 3) guardar en la base, 4) responder.
import { Router } from 'express';
import { ErrorApi } from './errores.js';
import { conBloqueo } from './db.js';
import { COLORES } from '../../src/data/mock.js';
import { HORAS_MAX } from '../../src/models/Usuario.js';
import { describir } from '../../src/models/dias.js';
import { limpiarTelefono, validarRegistro } from '../../src/models/validaciones.js';
import { calcularLibres } from '../../src/services/libres.js';
import { aMin, textoDuracion } from '../../src/utils/tiempo.js';
import { claveCorrecta, firmarToken, hashClave, HASH_FALSO, requiereSesion, soloAdmin } from './auth.js';
import { cabeEnLibre, idValido, leerParametros, leerRango } from './reglas.js';
import * as repo from './repos.js';

// Envuelve una ruta async para que cualquier error llegue al manejador central (app.js).
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
// Devuelve el valor solo si es texto; si no, cadena vacía (evita errores con datos raros).
const texto = (v) => (typeof v === 'string' ? v : '');

// Filtra qué datos se envían de cada persona según quién pregunta:
// el administrador (o la propia persona) ve todo; los demás solo ven nombre, color y horarios.
const serializar = (u, verDatos) => {
  const { clave, ...j } = u.toJSON(); // nunca se envía la contraseña
  if (verDatos) return j;
  return { ...j, usuario: j.nombre, apellidoPaterno: '', apellidoMaterno: '', telefono: '', correo: '' };
};

// Crea todas las rutas. Recibe el pool de MySQL (`db`) para poder consultar la base.
export function crearRutas(db) {
  const r = Router();
  // Middleware de sesión ya preparado con la base de datos, para no repetirlo en cada ruta.
  const sesion = requiereSesion(db);

  ///////////////////// Autenticación

  // Registro de un empleado nuevo. Público (no requiere sesión).
  r.post('/auth/registro', ah(async (req, res) => {
    // 1) Leer los datos del formulario (solo texto).
    const v = {
      nombre: texto(req.body?.nombre), apellidoPaterno: texto(req.body?.apellidoPaterno), apellidoMaterno: texto(req.body?.apellidoMaterno),
      telefono: texto(req.body?.telefono), correo: texto(req.body?.correo), clave: texto(req.body?.clave),
    };
    // 2) Validar: se revisan formato y que el nombre no exista.
    const existe = Boolean(await repo.filaPorNombre(db, v.nombre.trim()));
    const errores = validarRegistro(v, () => existe);
    if (Object.keys(errores).length) throw new ErrorApi(422, 'Revisa los datos del formulario.', errores);
    // Color: se toma en orden de la lista de colores, según cuántos empleados hay.
    const color = COLORES[(await repo.contarParticipantes(db)) % COLORES.length];
    try {
      // 3) Guardar, con la contraseña ya cifrada.
      const id = await repo.crearUsuario(db, {
        usuario: v.nombre.trim(), claveHash: await hashClave(v.clave), nombre: v.nombre.trim(),
        apellidoPaterno: v.apellidoPaterno.trim(), apellidoMaterno: v.apellidoMaterno.trim(),
        telefono: limpiarTelefono(v.telefono), correo: v.correo.trim().toLowerCase(), color,
      });
      res.status(201).json({ id }); // 201 = "creado"
    } catch (e) {
      // Si dos personas registran el mismo nombre al mismo tiempo, la base de datos lo rechaza aquí.
      if (e.code === 'ER_DUP_ENTRY') throw new ErrorApi(422, 'Revisa los datos del formulario.', { nombre: 'Ese nombre ya está registrado.' });
      throw e;
    }
  }));

  // Inicio de sesión. Público. Devuelve un token que el frontend guarda y manda en cada petición.
  r.post('/auth/login', ah(async (req, res) => {
    const fila = await repo.filaPorNombre(db, texto(req.body?.usuario).trim());
    // Siempre se compara una contraseña (si el usuario no existe, se usa HASH_FALSO) para no revelar qué nombres existen.
    const ok = await claveCorrecta(texto(req.body?.clave), fila?.clave_hash ?? HASH_FALSO);
    if (!fila || !ok) throw new ErrorApi(401, 'Usuario o contraseña incorrectos.');
    res.json({ token: firmarToken(fila), id: fila.id });
  }));

  ///////////////////////// Muestra los datos del usuario

  // Ruta principal de carga: devuelve todo lo que la pantalla necesita al entrar.
  r.get('/estado', sesion, ah(async (req, res) => {
    const yo = req.usuario;
    // Un empleado no ve al administrador en la lista; el administrador ve a todos.
    const usuarios = (await repo.cargarUsuarios(db)).filter((u) => yo.esAdmin || !u.esAdmin || u.id === yo.id);
    res.json({
      yo: yo.id,
      usuarios: usuarios.map((u) => serializar(u, yo.esAdmin || u.id === yo.id)),
      avisos: yo.esAdmin ? [] : await repo.avisosDe(db, yo.id), // el administrador no recibe avisos
      parametros: await repo.leerParametros(db),
    });
  }));

  ////////////////////////// Usuarios (solo administrador)

  // Cambia el color y/o si un empleado está incluido en la programación.
  r.patch('/usuarios/:id', sesion, soloAdmin, ah(async (req, res) => {
    const id = idValido(req.params.id);
    const cambios = {};
    if (req.body?.color !== undefined) {
      if (!/^#[0-9a-f]{6}$/i.test(texto(req.body.color))) throw new ErrorApi(400, 'El color no es válido.'); // formato #RRGGBB
      cambios.color = req.body.color;
    }
    if (req.body?.incluido !== undefined) {
      if (typeof req.body.incluido !== 'boolean') throw new ErrorApi(400, 'El valor de "incluido" no es válido.');
      cambios.incluido = req.body.incluido;
    }
    const u = await repo.usuarioPorId(db, id);
    if (!u || u.esAdmin) throw new ErrorApi(404, 'Usuario no encontrado.'); // no se puede editar al administrador
    await repo.actualizarUsuario(db, id, cambios);
    res.json({ ok: true });
  }));

  // Elimina a un empleado (con sus horarios y avisos).
  r.delete('/usuarios/:id', sesion, soloAdmin, ah(async (req, res) => {
    const id = idValido(req.params.id);
    const u = await repo.usuarioPorId(db, id);
    if (!u || u.esAdmin) throw new ErrorApi(404, 'Usuario no encontrado.');
    await repo.borrarUsuario(db, id); // sus horarios y avisos se borran en cascada
    res.json({ ok: true });
  }));

  ////////////////// Horarios

  // Crear un horario.
  // - Administrador: lo asigna directamente y queda "trabajando".
  // - Empleado: lo solicita y queda "esperando" hasta que el administrador lo acepte.
  r.post('/horarios', sesion, ah(async (req, res) => {
    const yo = req.usuario;
    const rango = leerRango(req.body);                              // 1) validar día y horas
    const objetivoId = yo.esAdmin ? idValido(req.body?.usuarioId) : yo.id; // el empleado solo puede pedir para sí mismo
    if (!yo.esAdmin && req.body?.usuarioId != null && Number(req.body.usuarioId) !== yo.id) {
      throw new ErrorApi(403, 'Solo puedes pedir horarios para ti.');
    }
    // 2) Todo lo siguiente va dentro de conBloqueo: evita que dos personas tomen el mismo lugar a la vez.
    const id = await conBloqueo(db, async (conn) => {
      const todos = await repo.cargarUsuarios(conn);
      const objetivo = todos.find((u) => u.id === objetivoId && !u.esAdmin);
      if (!objetivo) throw new ErrorApi(404, 'Usuario no encontrado.');
      const duracion = aMin(rango.fin) - aMin(rango.inicio);

      if (yo.esAdmin) {
        // El administrador solo no puede encimar un horario sobre otro del mismo empleado.
        if (objetivo.hayCruce(rango)) throw new ErrorApi(409, `${describir(rango)} se cruza con otro horario de ${objetivo.nombre}.`);
      } else {
        // Reglas para el empleado:
        if (objetivo.cruceConEstado(rango, 'trabajando')) throw new ErrorApi(409, 'Ya trabajas en este horario.');
        if (objetivo.cruceConEstado(rango, 'esperando')) throw new ErrorApi(409, 'Ya solicitaste este horario.');
        // El horario debe caer dentro de una franja libre (no ocupada por nadie).
        const libres = calcularLibres(todos.flatMap((u) => u.horarios), await repo.leerParametros(conn));
        if (!cabeEnLibre(libres, rango)) throw new ErrorApi(409, 'Este horario no está disponible.');
      }
      // Regla general: no pasar de 24 horas semanales (contando confirmados y solicitados).
      if (objetivo.superaMaximoCon(duracion)) {
        throw new ErrorApi(409, `Superarías el máximo de ${HORAS_MAX} h semanales. Ya sumas ${textoDuracion(objetivo.minutosSemana())} entre confirmados y solicitados.`);
      }

      const nuevoId = await repo.insertarHorario(conn, {
        usuarioId: objetivo.id, ...rango,
        estado: yo.esAdmin ? 'trabajando' : 'esperando',
        cambio: yo.esAdmin ? { tipo: 'agregado' } : null,
      });
      // Si lo asignó el administrador, la persona recibe un aviso.
      if (yo.esAdmin) await repo.crearAviso(conn, objetivo.id, `El administrador te asignó el horario ${describir(rango)}.`);
      return nuevoId;
    });
    res.status(201).json({ id });
  }));

  // Modificar día u horas de un horario existente (solo administrador).
  r.put('/horarios/:id', sesion, soloAdmin, ah(async (req, res) => {
    const id = idValido(req.params.id);
    const nuevo = leerRango(req.body);
    await conBloqueo(db, async (conn) => {
      const h = await repo.horarioPorId(conn, id);
      if (!h) throw new ErrorApi(404, 'Horario no encontrado.');
      const dueno = await repo.usuarioPorId(conn, h.participanteId);
      // Que el nuevo horario no choque con los demás de la misma persona.
      if (dueno.hayCruce(nuevo, id)) throw new ErrorApi(409, `${describir(nuevo)} se cruza con otro horario de la misma persona.`);
      // Y que sus horas semanales sigan dentro del máximo.
      const total = dueno.minutosSemana(id) + aMin(nuevo.fin) - aMin(nuevo.inicio);
      if (total > HORAS_MAX * 60) throw new ErrorApi(409, `Ese cambio dejaría a la persona con ${textoDuracion(total)} semanales; el máximo es ${HORAS_MAX} h.`);
      if (nuevo.dia === h.dia && nuevo.inicio === h.inicio && nuevo.fin === h.fin) return; // no cambió nada
      // Se guarda el horario original solo la primera vez (así siempre se sabe cómo era al principio).
      const original = h.cambio?.original ?? { dia: h.dia, inicio: h.inicio, fin: h.fin };
      await repo.moverHorario(conn, id, nuevo, original);
      await repo.crearAviso(conn, h.participanteId, `El administrador cambió tu horario de ${describir(h)} a ${describir(nuevo)}.`);
    });
    res.json({ ok: true });
  }));

  // Quitar un horario.
  // - Administrador: lo borra en cualquier momento (y avisa a la persona).
  // - Empleado: solo puede cancelar sus solicitudes que siguen en espera.
  r.delete('/horarios/:id', sesion, ah(async (req, res) => {
    const yo = req.usuario;
    const id = idValido(req.params.id);
    await conBloqueo(db, async (conn) => {
      const h = await repo.horarioPorId(conn, id);
      if (!h) throw new ErrorApi(404, 'Horario no encontrado.');
      if (yo.esAdmin) {
        await repo.borrarHorario(conn, id);
        await repo.crearAviso(conn, h.participanteId, `El administrador quitó tu horario ${describir(h)}.`);
      } else {
        if (h.participanteId !== yo.id) throw new ErrorApi(403, 'Ese horario no es tuyo.');
        if (h.estado !== 'esperando') throw new ErrorApi(409, 'Solo puedes cancelar solicitudes que siguen en espera.');
        await repo.borrarHorario(conn, id);
      }
    });
    res.json({ ok: true });
  }));

  // Acepta de una vez todas las solicitudes pendientes (de todos o de un solo empleado).
  r.post('/horarios/aceptar-todos', sesion, soloAdmin, ah(async (req, res) => {
    const filtro = req.body?.usuarioId == null ? null : idValido(req.body.usuarioId); // null = todos
    const aceptados = await conBloqueo(db, async (conn) => {
      const pendientes = (await repo.cargarUsuarios(conn))
        .filter((u) => !u.esAdmin && (filtro === null || u.id === filtro))
        .flatMap((u) => u.enEspera);
      for (const h of pendientes) {
        await repo.aceptarHorario(conn, h.id);
        await repo.crearAviso(conn, h.participanteId, `Tu horario ${describir(h)} fue aceptado.`);
      }
      return pendientes.length;
    });
    res.json({ aceptados });
  }));

  // Acepta una solicitud específica.
  r.post('/horarios/:id/aceptar', sesion, soloAdmin, ah(async (req, res) => {
    const id = idValido(req.params.id);
    await conBloqueo(db, async (conn) => {
      const h = await repo.horarioPorId(conn, id);
      if (!h) throw new ErrorApi(404, 'Horario no encontrado.');
      if (h.estado !== 'esperando') throw new ErrorApi(409, 'Ese horario ya está confirmado.');
      await repo.aceptarHorario(conn, id);
      await repo.crearAviso(conn, h.participanteId, `Tu horario ${describir(h)} fue aceptado.`);
    });
    res.json({ ok: true });
  }));

  ////////////// Avisos

  // Marca como vistos los avisos del usuario que hizo la petición.
  r.post('/avisos/vistos', sesion, ah(async (req, res) => {
    await repo.marcarAvisosVistos(db, req.usuario.id);
    res.json({ ok: true });
  }));

  ////////////// Parámetros (solo administrador)

  // Guarda la configuración general (horas, días y duración mínima).
  r.put('/parametros', sesion, soloAdmin, ah(async (req, res) => {
    const nuevos = leerParametros(req.body ?? {}, await repo.leerParametros(db));
    await repo.guardarParametros(db, nuevos);
    res.json(nuevos);
  }));

  return r;
}
