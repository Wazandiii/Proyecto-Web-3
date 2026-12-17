// Pruebas automáticas de la lógica de modelos (Usuario, Horario, validaciones y datos de ejemplo).
// Se ejecutan con `npm test`. Usan el módulo "node:test" que trae Node.js, sin instalar nada más.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Usuario, HORAS_MAX } from '../src/models/Usuario.js';
import { Horario } from '../src/models/Horario.js';
import { validarRegistro } from '../src/models/validaciones.js';
import { usuariosIniciales } from '../src/data/usuarios.js';

// Datos base de una persona para las pruebas.
const base = { id: 7, nombre: 'Ana', apellidoPaterno: 'Rojas', apellidoMaterno: 'Paz', telefono: '70011122', correo: 'ana@gmail.com', clave: 'secreta1' };

// Cada test() comprueba una regla del sistema.
test('un usuario nuevo tiene su vector de horarios vacío y todos sus datos', () => {
  const u = new Usuario(base);
  assert.deepEqual([...u.horarios], []);
  assert.equal(u.nombreCompleto, 'Ana Rojas Paz');
  assert.equal(u.usuario, 'Ana');
  assert.equal(u.participanteId, 7);
});

test('conHorario agrega al vector sin mutar el original', () => {
  const u = new Usuario(base);
  const u2 = u.conHorario({ id: 1, dia: 1, inicio: '08:00', fin: '12:00', estado: 'esperando' });
  assert.equal(u.horarios.length, 0);      // el original no cambió (inmutabilidad)
  assert.equal(u2.horarios.length, 1);
  assert.ok(u2.horarios[0] instanceof Horario);
  assert.equal(u2.horarios[0].participanteId, 7);
  assert.equal(u2.minutosSemana(), 240);   // 4 horas = 240 minutos
});

test('cruces: solapar cuenta, tocarse en el borde no', () => {
  const u = new Usuario(base).conHorario({ id: 1, dia: 1, inicio: '08:00', fin: '12:00' });
  assert.equal(u.hayCruce({ dia: 1, inicio: '11:00', fin: '13:00' }), true);   // se solapan
  assert.equal(u.hayCruce({ dia: 1, inicio: '12:00', fin: '14:00' }), false);  // solo se tocan
  assert.equal(u.hayCruce({ dia: 2, inicio: '08:00', fin: '12:00' }), false);  // otro día
  assert.equal(u.hayCruce({ dia: 1, inicio: '11:00', fin: '13:00' }, 1), false); // ignorando el propio
});

test('máximo semanal cuenta confirmados y solicitados', () => {
  let u = new Usuario(base)
    .conHorario({ id: 1, dia: 1, inicio: '08:00', fin: '16:00' })
    .conHorario({ id: 2, dia: 2, inicio: '08:00', fin: '16:00', estado: 'esperando' });
  assert.equal(u.minutosSemana(), 16 * 60);
  assert.equal(u.superaMaximoCon(8 * 60), false);     // llega justo al máximo
  assert.equal(u.superaMaximoCon(8 * 60 + 1), true);  // un minuto de más, supera
  assert.equal(HORAS_MAX, 24);
});

test('aceptar pendientes, modificar y quitar horarios', () => {
  let u = new Usuario(base)
    .conHorario({ id: 1, dia: 1, inicio: '08:00', fin: '10:00', estado: 'esperando' })
    .conHorario({ id: 2, dia: 2, inicio: '08:00', fin: '10:00', estado: 'trabajando' });
  u = u.conPendientesAceptados();
  assert.equal(u.enEspera.length, 0);
  assert.equal(u.confirmados.length, 2);
  u = u.conHorarioModificado(2, { inicio: '09:00', cambio: { tipo: 'editado', original: { dia: 2, inicio: '08:00', fin: '10:00' } } });
  assert.equal(u.buscarHorario(2).inicio, '09:00');
  u = u.sinHorario(1);
  assert.equal(u.horarios.length, 1);
});

test('datosPublicos nunca incluye la contraseña', () => {
  const pub = new Usuario(base).datosPublicos();
  assert.equal('clave' in pub, false);
  assert.equal(pub.telefono, '70011122');
  assert.equal(pub.correo, 'ana@gmail.com');
});

test('toJSON / desdeJSON hacen ida y vuelta con el vector de horarios', () => {
  const u = new Usuario(base).conHorario({ id: 1, dia: 3, inicio: '14:00', fin: '18:00' });
  const copia = Usuario.desdeJSON(JSON.parse(JSON.stringify(u)));
  assert.equal(copia.horarios.length, 1);
  assert.ok(copia.horarios[0] instanceof Horario);
  assert.equal(copia.nombreCompleto, u.nombreCompleto);
});

test('inicio de sesión: nombre sin distinguir mayúsculas y contraseña exacta', () => {
  const juan = usuariosIniciales.find((u) => u.usuario === 'Juan');
  assert.equal(juan.coincideCon(' juan ', '654321'), true);
  assert.equal(juan.coincideCon('juan', 'mala'), false);
});

test('datos de ejemplo: Admin, Juan y horarios con ids únicos', () => {
  assert.equal(usuariosIniciales.find((u) => u.esAdmin).usuario, 'Admin');
  const ids = usuariosIniciales.flatMap((u) => u.horarios.map((h) => h.id));
  assert.equal(new Set(ids).size, ids.length);   // ningún id repetido
  assert.equal(ids.length, 18);
  usuariosIniciales.forEach((u) => u.horarios.forEach((h) => assert.equal(h.participanteId, u.id)));
});

test('validación del registro', () => {
  const ok = { telefono: '70012345', correo: 'a@gmail.com', nombre: 'Ana', apellidoPaterno: 'Paz', apellidoMaterno: 'Roca', clave: '123456' };
  assert.deepEqual(validarRegistro(ok, () => false), {});                    // todo bien: sin errores
  const mal = validarRegistro({ ...ok, correo: 'a@hotmail.com', nombre: 'Ana María', clave: '123' }, () => false);
  assert.ok(mal.correo && mal.nombre && mal.clave);                          // correo, nombre y clave mal
  assert.ok(validarRegistro(ok, () => true).nombre);                         // nombre repetido
});
