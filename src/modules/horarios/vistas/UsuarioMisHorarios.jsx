// Vista principal del empleado: su calendario, sus horas, sus horarios y la forma de pedir nuevos.
// Puede arrastrar en el calendario o usar el formulario, y ve las franjas libres.
import { useState } from 'react';
import CalendarioHorario from '../CalendarioHorario';
import PanelBloque from '../PanelBloque';
import PanelAgregar from '../PanelAgregar';
import PanelLibres from '../PanelLibres';
import HorasSemana from '../../../components/common/HorasSemana';

export default function UsuarioMisHorarios({ yo, acciones }) {
  const [seleccionId, setSeleccionId] = useState(null); // horario seleccionado en el calendario
  const [elegido, setElegido] = useState(null);          // franja libre que se eligió en la lista
  const mios = yo.horarios;
  const seleccionado = mios.find((b) => b.id === seleccionId);

  return (
    <div className="row g-4">
      <div className="col-xl-8">
        <section className="panel panel-calendar">
          {/* El empleado puede crear (arrastrar) y ver sus propios bloques. No los puede mover. */}
          <CalendarioHorario
            usuarios={[yo]}
            libres={acciones.libres}
            seleccionId={seleccionId}
            onSeleccionar={setSeleccionId}
            onCrear={(r) => acciones.crear(yo, r)}
          />
          <p className="small text-muted mt-3 mb-0">
            Arrastra con el cursor para elegir tu horario. Las franjas resaltadas están libres; si eliges otra, te avisaremos que no está disponible.
          </p>
        </section>
      </div>
      <div className="col-xl-4 d-flex flex-column gap-4">
        <HorasSemana bloques={mios} />
        {seleccionado && (
          <PanelBloque
            key={`${seleccionado.id}-${seleccionado.estado}`}
            bloque={seleccionado}
            participante={yo}
            esAdmin={false}
            onQuitar={(id) => { acciones.quitar(id); setSeleccionId(null); }}
            onCerrar={() => setSeleccionId(null)}
          />
        )}
        {/* Al elegir una franja libre, se copia en el formulario de abajo (usando n para forzar su actualización). */}
        <PanelLibres libres={acciones.libres} onElegir={(l) => setElegido({ ...l, n: Date.now() })} />
        <PanelAgregar
          key={elegido?.n ?? 0}   // al cambiar, el formulario se vuelve a crear con el valor nuevo
          inicial={elegido}
          titulo="Postular a un horario"
          textoBoton="Solicitar horario"
          onAgregar={(r) => acciones.crear(yo, r)}
        />
      </div>
    </div>
  );
}

