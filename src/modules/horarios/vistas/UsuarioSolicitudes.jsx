// Vista del empleado con el estado de sus pedidos: en espera (puede cancelar), confirmados y novedades.
import EstadoBadge from '../../../components/common/EstadoBadge';
import { useApp } from '../../../context/AppContext';
import { describir, ordenBloques } from '../../../utils/horarios';

// Una fila de la lista. Si recibe onCancelar, muestra el botón Cancelar.
function Fila({ bloque, onCancelar }) {
  return (
    <li>
      <div className="fila-bloque fila-estatica">
        <span>{describir(bloque)}</span>
        <span className="d-flex align-items-center gap-2">
          <EstadoBadge estado={bloque.estado} />
          {onCancelar && <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => onCancelar(bloque.id)}>Cancelar</button>}
        </span>
      </div>
      {/* Si el administrador cambió el horario, se explica debajo. */}
      {bloque.cambio && (
        <small className="cambio-nota">
          <i className="bi bi-pencil-fill" />
          {bloque.cambio.tipo === 'agregado' ? 'Asignado por el administrador' : `Modificado por el administrador (antes ${describir(bloque.cambio.original)})`}
        </small>
      )}
    </li>
  );
}

export default function UsuarioSolicitudes({ yo, acciones, irA }) {
  const { bloques, avisos, marcarAvisosVistos } = useApp();
  // Solo los horarios de esta persona, separados por estado.
  const mios = ordenBloques(bloques.filter((b) => b.participanteId === yo.id));
  const enEspera = mios.filter((b) => b.estado === 'esperando');
  const confirmados = mios.filter((b) => b.estado === 'trabajando');
  // Avisos, del más reciente al más antiguo.
  const novedades = avisos.filter((a) => a.participanteId === yo.id).sort((a, z) => z.id - a.id);

  // Pide confirmación antes de cancelar una solicitud.
  const cancelar = (id) => {
    if (window.confirm('¿Cancelar esta solicitud?')) acciones.quitar(id);
  };

  return (
    <div className="row g-4">
      <div className="col-lg-7 d-flex flex-column gap-4">
        <section className="panel">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="panel-title mb-0">En espera ({enEspera.length})</h2>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => irA('mios')}>Pedir un horario</button>
          </div>
          {enEspera.length === 0
            ? <p className="text-muted small mb-0">No tienes solicitudes en espera.</p>
            : <ul className="lista-bloques">{enEspera.map((b) => <Fila key={b.id} bloque={b} onCancelar={cancelar} />)}</ul>}
        </section>

        <section className="panel">
          <h2 className="panel-title">Confirmados ({confirmados.length})</h2>
          {confirmados.length === 0
            ? <p className="text-muted small mb-0">Cuando el administrador acepte un horario, aparecerá aquí.</p>
            : <ul className="lista-bloques">{confirmados.map((b) => <Fila key={b.id} bloque={b} />)}</ul>}
        </section>
      </div>

      <div className="col-lg-5">
        <section className="panel">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="panel-title mb-0">Novedades del administrador</h2>
            {/* El botón aparece solo si hay avisos sin leer. */}
            {novedades.some((a) => !a.visto) && (
              <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => marcarAvisosVistos(yo.id)}>Marcar vistas</button>
            )}
          </div>
          {novedades.length === 0
            ? <p className="text-muted small mb-0">Todavía no hay novedades.</p>
            : (
              <ul className="lista-bloques">
                {/* La clase is-nueva resalta los avisos que aún no se han visto. */}
                {novedades.map((a) => (
                  <li key={a.id} className={`novedad ${a.visto ? '' : 'is-nueva'}`}>{a.texto}</li>
                ))}
              </ul>
            )}
        </section>
      </div>
    </div>
  );
}

