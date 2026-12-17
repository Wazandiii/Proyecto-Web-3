// Panel de configuración de la búsqueda: rango horario, días a evaluar y duración mínima, con un resumen.
// Los cambios se guardan solos (actualizarParametros); el botón "Buscar" solo baja a los resultados.
import { useApp } from '../../context/AppContext';
import { DIAS } from '../../data/mock';
import { aMin, textoDuracion } from '../../utils/tiempo';

// Duraciones que se pueden elegir (en minutos).
const DURACIONES = [30, 45, 60, 90, 120, 180];

// Parámetros de la búsqueda (rango horario, días y duración mínima) + botón para buscar.
export default function PanelParametros({ onBuscar }) {
  const { parametros, actualizarParametros } = useApp();
  const { inicio, fin, dias, duracionMin } = parametros;
  const rangoInvalido = aMin(fin) <= aMin(inicio); // la hora final debe ser posterior
  const sinDias = dias.length === 0;

  // Agrega o quita un día de la lista.
  const alternarDia = (id) =>
    actualizarParametros({ dias: dias.includes(id) ? dias.filter((d) => d !== id) : [...dias, id] });

  // Nombres cortos de los días elegidos, para el resumen ("Lun, Mar, Mié").
  const nombresDias = DIAS.filter((d) => dias.includes(d.id)).map((d) => d.corto).join(', ');

  return (
    <div className="row g-4">
      <div className="col-lg-8">
        <section className="panel mb-4">
          <h2 className="panel-title">Rango horario</h2>
          <div className="row g-3" style={{ maxWidth: 420 }}>
            <div className="col">
              <label htmlFor="inicio" className="form-label">Desde</label>
              <input id="inicio" type="time" className="form-control" value={inicio} onChange={(e) => actualizarParametros({ inicio: e.target.value })} />
            </div>
            <div className="col">
              <label htmlFor="fin" className="form-label">Hasta</label>
              <input id="fin" type="time" className={`form-control ${rangoInvalido ? 'is-invalid' : ''}`} value={fin} onChange={(e) => actualizarParametros({ fin: e.target.value })} />
            </div>
          </div>
          {rangoInvalido && <p className="text-danger small mt-2 mb-0">La hora final debe ser posterior a la inicial.</p>}
        </section>

        <section className="panel mb-4">
          <h2 className="panel-title">Días a evaluar</h2>
          <div className="chips-row" role="group" aria-label="Días a evaluar">
            {DIAS.map((d) => (
              <button key={d.id} type="button" aria-pressed={dias.includes(d.id)} className={`dia-pill ${dias.includes(d.id) ? 'is-active' : ''}`} onClick={() => alternarDia(d.id)}>
                {d.largo}
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2 className="panel-title">Duración mínima del turno libre</h2>
          <div className="chips-row" role="group" aria-label="Duración mínima">
            {DURACIONES.map((m) => (
              <button key={m} type="button" aria-pressed={duracionMin === m} className={`dia-pill ${duracionMin === m ? 'is-active' : ''}`} onClick={() => actualizarParametros({ duracionMin: m })}>
                {textoDuracion(m)}
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="col-lg-4">
        <aside className="panel resumen">
          <h2 className="panel-title">Resumen</h2>
          <p className="mb-2">Buscaremos coincidencias entre las <strong>{inicio}</strong> y las <strong>{fin}</strong>.</p>
          <p className="mb-2">{sinDias ? 'Elige al menos un día.' : <>Días: {nombresDias}.</>}</p>
          <p className="mb-4">Cada coincidencia debe durar mínimo {textoDuracion(duracionMin)}.</p>
          {/* El botón se desactiva si el rango o los días no son válidos. */}
          <button type="button" className="btn btn-primary w-100" disabled={rangoInvalido || sinDias} onClick={onBuscar}>
            <i className="bi bi-search me-2" />Buscar coincidencias
          </button>
        </aside>
      </div>
    </div>
  );
}

