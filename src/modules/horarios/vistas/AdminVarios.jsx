// Vista del administrador para VARIOS empleados a la vez: calendario combinado y resumen del grupo.
// Para asignar horarios nuevos hay que ir a la vista "Un empleado".
import { useState } from 'react';
import SelectorPersonas from '../../../components/common/SelectorPersonas';
import ResumenPersonas from '../../../components/common/ResumenPersonas';
import { useApp } from '../../../context/AppContext';
import CalendarioHorario from '../CalendarioHorario';
import PanelBloque from '../PanelBloque';

export default function AdminVarios({ acciones, irA }) {
  const app = useApp();
  const { participantes, bloques } = app;
  const [ids, setIds] = useState(participantes.map((p) => p.id)); // por defecto, todos seleccionados
  const [seleccionId, setSeleccionId] = useState(null);

  const elegidos = participantes.filter((p) => ids.includes(p.id));
  const delGrupo = elegidos.flatMap((u) => u.horarios);            // todos los horarios del grupo
  const seleccionado = delGrupo.find((b) => b.id === seleccionId);
  const dueno = seleccionado && participantes.find((p) => p.id === seleccionado.participanteId);

  // Contadores de solicitudes en espera por persona.
  const contadores = {};
  bloques.filter((b) => b.estado === 'esperando').forEach((b) => { contadores[b.participanteId] = (contadores[b.participanteId] ?? 0) + 1; });

  return (
    <>
      <SelectorPersonas personas={participantes} seleccion={ids} contadores={contadores} onCambiar={setIds} multiple etiqueta="Empleados" />

      <div className="row g-4 mt-0">
        <div className="col-xl-8">
          <section className="panel panel-calendar">
            {/* Sin onCrear: en esta vista no se pueden crear horarios; sí se pueden mover (onMover). */}
            <CalendarioHorario
              usuarios={elegidos}
              seleccionId={seleccionId}
              onSeleccionar={setSeleccionId}
              onMover={acciones.mover}
            />
            <p className="small text-muted mt-3 mb-0">
              Para asignar un horario nuevo, abre la vista{' '}
              <button type="button" className="btn btn-link btn-sm p-0 align-baseline" onClick={() => irA('empleado')}>Un empleado</button>.
            </p>
          </section>
        </div>
        <div className="col-xl-4 d-flex flex-column gap-4">
          {seleccionado && dueno && (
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
          )}
          <ResumenPersonas titulo="Empleados seleccionados" personas={elegidos} bloques={bloques} />
        </div>
      </div>
    </>
  );
}

