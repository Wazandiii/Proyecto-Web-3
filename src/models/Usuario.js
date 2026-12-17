import { Horario, ESTADO_ESPERANDO, ESTADO_TRABAJANDO } from './Horario.js';

export const HORAS_MIN = 16;
export const HORAS_MAX = 24;

// Cada persona del sistema (administrador o empleado) es un Usuario.
// `horarios` es el vector con todos sus bloques de trabajo; el calendario se dibuja a partir de él.
// Es inmutable: los métodos `con...` / `sin...` devuelven un Usuario nuevo (encaja con el estado de React
// y también sirve tal cual en un servidor Node).
export class Usuario {
  constructor({
    id, usuario, clave, rol = 'usuario',
    nombre, apellidoPaterno = '', apellidoMaterno = '', telefono = '', correo = '',
    color = '#7A5640', incluido = true, horarios = [],
  }) {
    this.id = id;
    this.usuario = usuario ?? nombre; // nombre con el que inicia sesión
    this.clave = clave; // solo demostración: en el back-end real va con hash
    this.rol = rol; // 'admin' | 'usuario'
    this.nombre = nombre;
    this.apellidoPaterno = apellidoPaterno;
    this.apellidoMaterno = apellidoMaterno;
    this.telefono = telefono;
    this.correo = correo;
    this.color = color;
    this.incluido = incluido; // ¿entra en la programación actual?
    this.horarios = Object.freeze(
      horarios.map((h) => (h instanceof Horario ? h : new Horario({ ...h, participanteId: id })))
    );
    Object.freeze(this);
  }

  // ---- Identidad ----
  get esAdmin() { return this.rol === 'admin'; }
  // Id con el que los horarios y avisos se relacionan con esta persona (el administrador no trabaja turnos).
  get participanteId() { return this.esAdmin ? null : this.id; }
  get nombreCompleto() {
    return [this.nombre, this.apellidoPaterno, this.apellidoMaterno].filter(Boolean).join(' ');
  }
  coincideCon(nombre, clave) {
    return this.usuario.toLowerCase() === nombre.trim().toLowerCase() && this.clave === clave;
  }

  // ---- Consultas sobre el vector de horarios ----
  horariosDe(estado) { return this.horarios.filter((h) => h.estado === estado); }
  get confirmados() { return this.horariosDe(ESTADO_TRABAJANDO); }
  get enEspera() { return this.horariosDe(ESTADO_ESPERANDO); }
  buscarHorario(id) { return this.horarios.find((h) => h.id === id); }

  // Horas semanales: cuentan los confirmados y los solicitados.
  minutosSemana(ignorarId = null) {
    return this.horarios.filter((h) => h.id !== ignorarId).reduce((s, h) => s + h.duracionMin, 0);
  }
  get bajoElMinimo() { return this.minutosSemana() < HORAS_MIN * 60; }
  superaMaximoCon(minutosExtra, ignorarId = null) {
    return this.minutosSemana(ignorarId) + minutosExtra > HORAS_MAX * 60;
  }

  hayCruce({ dia, inicio, fin }, ignorarId = null) {
    return this.horarios.some((h) => h.id !== ignorarId && h.seCruzaCon({ dia, inicio, fin }));
  }
  cruceConEstado(rango, estado) {
    return this.horarios.find((h) => h.estado === estado && h.seCruzaCon(rango));
  }

  // ---- Cambios (devuelven un Usuario nuevo) ----
  #copia(cambios) { return new Usuario({ ...this, ...cambios }); }

  conHorario(datos) { return this.#copia({ horarios: [...this.horarios, new Horario({ ...datos, participanteId: this.id })] }); }
  sinHorario(id) { return this.#copia({ horarios: this.horarios.filter((h) => h.id !== id) }); }
  conHorarioModificado(id, cambios) {
    return this.#copia({ horarios: this.horarios.map((h) => (h.id === id ? h.con(cambios) : h)) });
  }
  conPendientesAceptados() {
    return this.#copia({ horarios: this.horarios.map((h) => (h.esperando ? h.con({ estado: ESTADO_TRABAJANDO }) : h)) });
  }
  conColor(color) { return this.#copia({ color }); }
  conIncluido(incluido) { return this.#copia({ incluido }); }

  // ---- Salida ----
  // Ficha para mostrar al administrador: nunca incluye la contraseña.
  datosPublicos() {
    const { clave, horarios, ...resto } = this;
    return { ...resto, nombreCompleto: this.nombreCompleto, totalHorarios: horarios.length };
  }

  toJSON() {
    const { id, usuario, clave, rol, nombre, apellidoPaterno, apellidoMaterno, telefono, correo, color, incluido, horarios } = this;
    return { id, usuario, clave, rol, nombre, apellidoPaterno, apellidoMaterno, telefono, correo, color, incluido, horarios };
  }

  static desdeJSON(obj) { return new Usuario(obj); }
}
