import { useState } from 'react';
import EstadoVacio from '../../../components/common/EstadoVacio';
import SelectorPersonas from '../../../components/common/SelectorPersonas';
import ResumenPersonas from '../../../components/common/ResumenPersonas';
import { useApp } from '../../../context/AppContext';
import CalendarioHorario from '../CalendarioHorario';

export default function UsuarioCompaneros({ yo, acciones }) {
  const { participantes, bloques } = useApp();
  const companeros = participantes.filter((p) => p.id !== yo.id);
  const [ids, setIds] = useState(companeros.slice(0, 1).map((p) => p.id));
  const [conMios, setConMios] = useState(false);

  if (companeros.length === 0) {
    return <EstadoVacio icono="bi-people" titulo="Aún no tienes compañeros" texto="Cuando el administrador agregue más personas, podrás ver sus horarios aquí." />;
  }

  const elegidos = companeros.filter((p) => ids.includes(p.id));
  const visibles = new Set([...ids, ...(conMios ? [yo.id] : [])]);
  const enCalendario = participantes.filter((p) => visibles.has(p.id));

  return (
    <>
      <SelectorPersonas personas={companeros} seleccion={ids} onCambiar={setIds} multiple etiqueta="Compañeros" />
      <div className="form-check form-switch mb-4">
        <input className="form-check-input" type="checkbox" role="switch" id="con-mios" checked={conMios} onChange={(e) => setConMios(e.target.checked)} />
        <label className="form-check-label" htmlFor="con-mios">Comparar con mis horarios</label>
      </div>

      <div className="row g-4">
        <div className="col-xl-8">
          <section className="panel panel-calendar">
            <CalendarioHorario usuarios={enCalendario} libres={acciones.libres} />
            <p className="small text-muted mt-3 mb-0">
              {elegidos.length === 0 ? 'Elige a uno o más compañeros para ver cuándo trabajan.' : 'Las franjas resaltadas están libres: nadie las ocupa.'}
            </p>
          </section>
        </div>
        <div className="col-xl-4">
          <ResumenPersonas titulo="Compañeros seleccionados" personas={elegidos} bloques={bloques} />
        </div>
      </div>
    </>
  );
}
