// Detalle de un horario seleccionado. El administrador puede cambiar día y horas, aceptar, guardar o quitar.
// El empleado solo puede ver su horario y cancelar la solicitud si todavía está en espera.
// Se monta con `key` (en el componente padre) para reiniciar el formulario al cambiar de bloque.
import { useState } from 'react';
import EstadoBadge from '../../components/common/EstadoBadge';
import { DIAS } from '../../data/mock';
import { aMin } from '../../utils/tiempo';
import { describir } from '../../utils/horarios';

export default function PanelBloque({ bloque, participante, esAdmin, onAceptar, onGuardar, onQuitar, onCerrar }) {
  // Valores editables del formulario, iniciados con los datos actuales del bloque.
  const [dia, setDia] = useState(bloque.dia);
  const [inicio, setInicio] = useState(bloque.inicio);
  const [fin, setFin] = useState(bloque.fin);
  const invalido = aMin(fin) <= aMin(inicio);                                   // la hora final debe ser posterior
  const sinCambios = dia === bloque.dia && inicio === bloque.inicio && fin === bloque.fin;

  // Pide confirmación antes de quitar o cancelar (el texto cambia según el rol).
  const quitar = () => {
    const texto = esAdmin ? '¿Quitar este horario? Se avisará al usuario.' : '¿Cancelar esta solicitud?';
    if (window.confirm(texto)) onQuitar(bloque.id);
  };

  return (
    <section className="panel panel-detalle">
      <div className="d-flex justify-content-between align-items-start mb-2">
        <h2 className="panel-title mb-0">
          <span className="dot me-2" style={{ background: participante.color }} />
          {participante.nombre}
        </h2>
        <button type="button" className="btn btn-sm btn-icon" aria-label="Cerrar detalle" onClick={onCerrar}><i className="bi bi-x-lg" /></button>
      </div>

      <div className="d-flex align-items-center gap-2 mb-3">
        <EstadoBadge estado={bloque.estado} />
        <span>{describir(bloque)}</span>
      </div>

      {/* Si el administrador lo asignó o modificó, se explica aquí. */}
      {bloque.cambio && (
        <p className="cambio-nota mb-3">
          <i className="bi bi-pencil-fill" />
          {bloque.cambio.tipo === 'agregado'
            ? 'Asignado por el administrador.'
            : `Modificado por el administrador. Antes: ${describir(bloque.cambio.original)}.`}
        </p>
      )}

      {esAdmin ? (
        <>
          <label htmlFor="det-dia" className="form-label">Día</label>
          <select id="det-dia" className="form-select mb-3" value={dia} onChange={(e) => setDia(Number(e.target.value))}>
            {DIAS.map((d) => <option key={d.id} value={d.id}>{d.largo}</option>)}
          </select>
          <div className="row g-2 mb-3">
            <div className="col">
              <label htmlFor="det-desde" className="form-label">Desde</label>
              <input id="det-desde" type="time" className="form-control" value={inicio} onChange={(e) => setInicio(e.target.value)} />
            </div>
            <div className="col">
              <label htmlFor="det-hasta" className="form-label">Hasta</label>
              <input id="det-hasta" type="time" className={`form-control ${invalido ? 'is-invalid' : ''}`} value={fin} onChange={(e) => setFin(e.target.value)} />
            </div>
          </div>
          <div className="d-grid gap-2">
            {/* Aceptar solo aparece si el horario está en espera. */}
            {bloque.estado === 'esperando' && (
              <button type="button" className="btn btn-primary" onClick={() => onAceptar(bloque.id)}>Aceptar horario</button>
            )}
            <button type="button" className="btn btn-outline-primary" disabled={invalido || sinCambios} onClick={() => onGuardar(bloque.id, { dia, inicio, fin })}>
              Guardar cambios
            </button>
            <button type="button" className="btn btn-link text-danger" onClick={quitar}>Quitar horario</button>
          </div>
        </>
      ) : bloque.estado === 'esperando' ? (
        <>
          <p className="text-muted small">El administrador todavía no confirmó este horario.</p>
          <button type="button" className="btn btn-outline-primary w-100" onClick={quitar}>Cancelar solicitud</button>
        </>
      ) : (
        <p className="text-muted small mb-0">Este horario ya está confirmado. Solo el administrador puede cambiarlo.</p>
      )}
    </section>
  );
}

