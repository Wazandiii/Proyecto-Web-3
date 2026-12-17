// Vista del administrador para UN empleado: calendario, datos, horas, aceptar solicitudes
// y asignar horarios nuevos.
import { useState } from 'react';
import SelectorPersonas from '../../../components/common/SelectorPersonas';
import ResumenPersonas from '../../../components/common/ResumenPersonas';
import DatosUsuario from '../../../components/common/DatosUsuario';
import SelectorColor from '../../../components/common/SelectorColor';
import HorasSemana from '../../../components/common/HorasSemana';
import { useApp } from '../../../context/AppContext';
import { useAuth } from '../../../context/AuthContext';
import CalendarioHorario from '../CalendarioHorario';
import PanelBloque from '../PanelBloque';
import PanelAgregar from '../PanelAgregar';

export default function AdminEmpleado({ acciones }) {
  const app = useApp();
  const { cuentaDe } = useAuth();
  const { participantes, bloques } = app;
  const [empId, setEmpId] = useState(participantes[0].id); // empleado elegido (por defecto, el primero)
  const [seleccionId, setSeleccionId] = useState(null);     // horario que se está viendo en detalle

  const emp = participantes.find((p) => p.id === empId) ?? participantes[0];
  const suyos = emp.horarios;
  const enEspera = suyos.filter((b) => b.estado === 'esperando').length;
  const seleccionado = suyos.find((b) => b.id === seleccionId);

  // Cuenta cuántas solicitudes en espera tiene cada persona (para los contadores de los chips).
  const contadores = {};
  bloques.filter((b) => b.estado === 'esperando').forEach((b) => { contadores[b.participanteId] = (contadores[b.participanteId] ?? 0) + 1; });

  return (
    <>
      {/* Selector de un solo empleado: al elegir otro, se limpia el detalle abierto. */}
      <SelectorPersonas personas={participantes} seleccion={[emp.id]} contadores={contadores}
        onCambiar={([id]) => { setEmpId(id); setSeleccionId(null); }} etiqueta="Empleado" />

      <div className="row g-4 mt-0">
        <div className="col-xl-8">
          <section className="panel panel-calendar">
            <CalendarioHorario
              usuarios={[emp]}
              seleccionId={seleccionId}
              onSeleccionar={setSeleccionId}
              onCrear={(r) => acciones.crear(emp, r)}   // arrastrar en el calendario crea un horario
              onMover={acciones.mover}                  // mover o estirar un bloque lo ajusta
            />
            <p className="small text-muted mt-3 mb-0">Arrastra en una franja libre para asignar un horario a {emp.nombre}. Arrastra o estira un bloque para ajustarlo.</p>
          </section>
        </div>
        <div className="col-xl-4 d-flex flex-column gap-4">
          <div>
            <section className="panel mb-3">
              <h2 className="panel-title">Datos del usuario</h2>
              <DatosUsuario cuenta={cuentaDe(emp.id)} />
              <h3 className="subtitulo-panel">Color del usuario</h3>
              <SelectorColor color={emp.color} onCambiar={(c) => app.cambiarColorParticipante(emp.id, c)} />
            </section>
            <div className="mb-3"><HorasSemana bloques={suyos} titulo={`Horas de ${emp.nombre}`} /></div>
            <ResumenPersonas titulo="Resumen" personas={[emp]} bloques={bloques} />
            {enEspera > 0 && (
              <button type="button" className="btn btn-primary w-100 mt-2" onClick={() => app.aceptarTodos(emp.id)}>
                Aceptar sus {enEspera} solicitudes
              </button>
            )}
          </div>
          {seleccionado && (
            // La `key` cambia si el horario se modifica, para que el formulario se reinicie con los datos nuevos.
            <PanelBloque
              key={`${seleccionado.id}-${seleccionado.dia}-${seleccionado.inicio}-${seleccionado.fin}-${seleccionado.estado}`}
              bloque={seleccionado}
              participante={emp}
              esAdmin
              onAceptar={app.aceptarBloque}
              onGuardar={acciones.mover}
              onQuitar={(id) => { acciones.quitar(id); setSeleccionId(null); }}
              onCerrar={() => setSeleccionId(null)}
            />
          )}
          <PanelAgregar titulo={`Asignar horario a ${emp.nombre}`} textoBoton="Asignar horario" onAgregar={(r) => acciones.crear(emp, r)} />
        </div>
      </div>
    </>
  );
}

