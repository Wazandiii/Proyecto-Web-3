// Vista del administrador con una tabla de solicitudes: filtrar por estado y por empleado,
// aceptar en bloque y revisar cada horario en el panel de detalle.
import { useState } from 'react';
import EstadoBadge from '../../../components/common/EstadoBadge';
import { useApp } from '../../../context/AppContext';
import { describir, ordenBloques } from '../../../utils/horarios';
import PanelBloque from '../PanelBloque';

// Filtros de estado disponibles.
const FILTROS = [
  { id: 'esperando', texto: 'En espera' },
  { id: 'trabajando', texto: 'Aceptadas' },
  { id: 'todas', texto: 'Todas' },
];

export default function AdminSolicitudes({ acciones }) {
  const app = useApp();
  const { participantes, bloques } = app;
  const [filtro, setFiltro] = useState('esperando');   // filtro de estado activo
  const [empFiltro, setEmpFiltro] = useState('');      // '' = todos los empleados
  const [seleccionId, setSeleccionId] = useState(null);

  // Nombre del dueño de un horario (para ordenar por nombre).
  const nombre = (b) => participantes.find((p) => p.id === b.participanteId)?.nombre ?? '';
  // Aplica filtros de estado y empleado, y ordena por nombre.
  const filas = ordenBloques(
    bloques.filter((b) => (filtro === 'todas' || b.estado === filtro) && (empFiltro === '' || b.participanteId === Number(empFiltro)))
  ).sort((a, z) => nombre(a).localeCompare(nombre(z)));
  const porAceptar = filas.filter((b) => b.estado === 'esperando').length;

  const seleccionado = bloques.find((b) => b.id === seleccionId);
  const dueno = seleccionado && participantes.find((p) => p.id === seleccionado.participanteId);

  // Acepta todas las solicitudes visibles: de un empleado si hay filtro, o de todos.
  const aceptarVisibles = () => app.aceptarTodos(empFiltro === '' ? null : Number(empFiltro));
  // Pide confirmación antes de quitar un horario desde la tabla.
  const quitar = (id) => {
    if (window.confirm('¿Quitar este horario? Se avisará al usuario.')) {
      acciones.quitar(id);
      if (id === seleccionId) setSeleccionId(null);
    }
  };

  return (
    <div className="row g-4">
      <div className="col-xl-8">
        <section className="panel">
          <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
            <div className="chips-row" role="group" aria-label="Filtrar por estado">
              {FILTROS.map((f) => (
                <button key={f.id} type="button" aria-pressed={filtro === f.id} className={`dia-pill ${filtro === f.id ? 'is-active' : ''}`} onClick={() => setFiltro(f.id)}>{f.texto}</button>
              ))}
            </div>
            <select className="form-select w-auto ms-auto" aria-label="Filtrar por empleado" value={empFiltro} onChange={(e) => setEmpFiltro(e.target.value)}>
              <option value="">Todos los empleados</option>
              {participantes.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
            {porAceptar > 1 && <button type="button" className="btn btn-primary" onClick={aceptarVisibles}>Aceptar {porAceptar}</button>}
          </div>

          {filas.length === 0 ? (
            <p className="text-muted mb-0 py-4 text-center">No hay solicitudes con este filtro.</p>
          ) : (
            <div className="table-responsive">
              <table className="table tabla-solicitudes align-middle mb-0">
                <thead>
                  <tr><th>Empleado</th><th>Horario</th><th>Estado</th><th className="text-end">Acciones</th></tr>
                </thead>
                <tbody>
                  {filas.map((b) => {
                    const p = participantes.find((x) => x.id === b.participanteId);
                    return (
                      <tr key={b.id} className={b.id === seleccionId ? 'is-active' : ''}>
                        <td>
                          {/* Clic en el nombre abre el detalle del horario. */}
                          <button type="button" className="fila-link" onClick={() => setSeleccionId(b.id)}>
                            <span className="dot me-2" style={{ background: p?.color }} />{p?.nombre}
                          </button>
                        </td>
                        <td>
                          {describir(b)}
                          {b.cambio && <i className="bi bi-pencil-fill ms-2 text-muted small" title="Modificado por el administrador" />}
                        </td>
                        <td><EstadoBadge estado={b.estado} /></td>
                        <td className="text-end text-nowrap">
                          {b.estado === 'esperando' && <button type="button" className="btn btn-sm btn-primary me-1" onClick={() => app.aceptarBloque(b.id)}>Aceptar</button>}
                          <button type="button" className="btn btn-sm btn-icon" aria-label={`Quitar horario de ${p?.nombre}`} onClick={() => quitar(b.id)}><i className="bi bi-trash3" /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <div className="col-xl-4">
        {seleccionado && dueno ? (
          <PanelBloque
            key={`${seleccionado.id}-${seleccionado.dia}-${seleccionado.inicio}-${seleccionado.fin}-${seleccionado.estado}`}
            bloque={seleccionado}
            participante={dueno}
            esAdmin
            onAceptar={app.aceptarBloque}
            onGuardar={acciones.mover}
            onQuitar={(id) => { acciones.quitar(id); setSeleccionId(null); }}
            onCerrar={() => setSeleccionId(null)}
          />
        ) : (
          <section className="panel">
            <h2 className="panel-title">Detalle</h2>
            <p className="text-muted small mb-0">Elige un empleado de la tabla para ver su horario y ajustarlo antes de aceptarlo.</p>
          </section>
        )}
      </div>
    </div>
  );
}

