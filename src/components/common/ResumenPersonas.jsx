// Lista resumen de las personas seleccionadas: cuántas horas confirmadas, en espera y en total,
// marcando en rojo a quienes están por debajo del mínimo semanal.
import { HORAS_MIN, minutosDe } from '../../utils/horarios';
import { textoDuracion } from '../../utils/tiempo';

export default function ResumenPersonas({ titulo, personas, bloques }) {
  return (
    <section className="panel">
      <h2 className="panel-title">{titulo}</h2>
      {personas.length === 0 ? (
        <p className="text-muted small mb-0">Aún no hay nadie seleccionado.</p>
      ) : (
        <ul className="lista-bloques">
          {personas.map((p) => {
            // Bloques de esta persona, separados por estado, y su total de minutos.
            const suyos = bloques.filter((b) => b.participanteId === p.id);
            const enEspera = suyos.filter((b) => b.estado === 'esperando').length;
            const confirmados = suyos.filter((b) => b.estado === 'trabajando');
            const total = minutosDe(suyos);
            const bajo = total < HORAS_MIN * 60;
            return (
              <li key={p.id} className="resumen-fila">
                <span className="fw-semibold"><span className="dot me-2" style={{ background: p.color }} />{p.nombre}</span>
                <span className="resumen-datos">
                  <small>{textoDuracion(minutosDe(confirmados))} confirmadas</small>
                  <small>{enEspera} en espera</small>
                  <small className={bajo ? 'horas-bajo' : ''}>{textoDuracion(total)} en total{bajo ? ` · bajo el mínimo de ${HORAS_MIN} h` : ''}</small>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

