// Modelo de un bloque de trabajo (un "horario") de una persona.
import { aMin } from '../utils/tiempo.js';

// Estados posibles de un horario:
// - "esperando": el empleado lo pidió y el administrador aún no lo acepta.
// - "trabajando": ya está confirmado.
export const ESTADO_ESPERANDO = 'esperando';
export const ESTADO_TRABAJANDO = 'trabajando';

// Un bloque de trabajo semanal: día (0 = domingo ... 6 = sábado) + hora de inicio y de fin "HH:MM".
// Es inmutable: para cambiarlo se usa `con(...)`, que devuelve un Horario nuevo (no modifica el original).
export class Horario {
  constructor({ id, participanteId, dia, inicio, fin, estado = ESTADO_TRABAJANDO, cambio = null }) {
    this.id = id;
    this.participanteId = participanteId; // id del Usuario dueño del horario
    this.dia = dia;
    this.inicio = inicio;
    this.fin = fin;
    this.estado = estado;
    this.cambio = cambio; // null | { tipo: 'agregado' } | { tipo: 'editado', original: {dia, inicio, fin} }
    Object.freeze(this); // impide modificar el objeto por accidente
  }

  // Duración en minutos (ej. 10:00–12:00 -> 120)
  get duracionMin() {
    return aMin(this.fin) - aMin(this.inicio);
  }

  get esperando() { return this.estado === ESTADO_ESPERANDO; }
  get trabajando() { return this.estado === ESTADO_TRABAJANDO; }

  // ¿Se solapa con otro rango del mismo día? (tocarse en el borde no cuenta:
  // por ejemplo, 10:00–12:00 y 12:00–14:00 no se cruzan)
  seCruzaCon({ dia, inicio, fin }) {
    return this.dia === dia && aMin(inicio) < aMin(this.fin) && aMin(fin) > aMin(this.inicio);
  }

  // Devuelve una copia con algunos campos cambiados.
  con(cambios) {
    return new Horario({ ...this, ...cambios });
  }

  // Lo que se envía como JSON (solo los campos necesarios).
  toJSON() {
    const { id, participanteId, dia, inicio, fin, estado, cambio } = this;
    return { id, participanteId, dia, inicio, fin, estado, cambio };
  }
}

