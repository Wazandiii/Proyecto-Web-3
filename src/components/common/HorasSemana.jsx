// Panel que muestra cuántas horas lleva una persona en la semana, con una barra de progreso.
// Indica si está por debajo del mínimo (16 h), dentro del rango, o al máximo (24 h).
import { HORAS_MAX, HORAS_MIN, minutosDe } from '../../utils/horarios';
import { textoDuracion } from '../../utils/tiempo';

// Horas de la semana de una persona. Cuentan los horarios confirmados y los solicitados.
export default function HorasSemana({ bloques, titulo = 'Tus horas de la semana' }) {
  const confirmadas = minutosDe(bloques.filter((b) => b.estado === 'trabajando'));
  const solicitadas = minutosDe(bloques.filter((b) => b.estado === 'esperando'));
  const total = confirmadas + solicitadas;
  const min = HORAS_MIN * 60;
  const max = HORAS_MAX * 60;
  // Estado según el total: "bajo" (< mínimo), "lleno" (>= máximo) u "ok".
  const estado = total < min ? 'bajo' : total >= max ? 'lleno' : 'ok';
  const mensaje = {
    bajo: `Te faltan ${textoDuracion(min - total)} para llegar al mínimo de ${HORAS_MIN} h.`,
    ok: `Cumples el mínimo. Puedes sumar hasta ${textoDuracion(max - total)} más.`,
    lleno: `Llegaste al máximo de ${HORAS_MAX} h semanales.`,
  }[estado];

  return (
    <section className="panel">
      <h2 className="panel-title">{titulo}</h2>
      <div className="d-flex justify-content-between align-items-baseline mb-2">
        <strong className="fs-4">{textoDuracion(total)}</strong>
        <small className="text-muted">mínimo {HORAS_MIN} h · máximo {HORAS_MAX} h</small>
      </div>
      {/* Barra de progreso: el relleno llega hasta el total; la marca indica dónde está el mínimo. */}
      <div
        className="horas-barra"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={HORAS_MAX}
        aria-valuenow={Math.round((total / 60) * 10) / 10}
        aria-label="Horas semanales"
      >
        <div className={`horas-relleno ${estado}`} style={{ width: `${Math.min(100, (total / max) * 100)}%` }} />
        <span className="horas-marca" style={{ left: `${(min / max) * 100}%` }} aria-hidden="true" />
      </div>
      <p className={`small mt-2 mb-1 ${estado === 'bajo' ? 'horas-bajo' : ''}`}>{mensaje}</p>
      <small className="text-muted">
        {textoDuracion(confirmadas)} confirmadas · {textoDuracion(solicitadas)} solicitadas
      </small>
    </section>
  );
}

