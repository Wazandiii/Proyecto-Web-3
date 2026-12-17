// Pantalla de Participantes (solo administrador): lista de empleados con sus datos, color e inclusión.
import PageHeader from '../../components/common/PageHeader';
import EstadoVacio from '../../components/common/EstadoVacio';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import TarjetaParticipante from './TarjetaParticipante';

export default function ParticipantesPage() {
  const { participantes, bloques, eliminarParticipante, alternarParticipante, cambiarColorParticipante } = useApp();
  const { cuentaDe } = useAuth();
  // Cuántos empleados están incluidos en la programación actual.
  const incluidos = participantes.filter((p) => p.incluido).length;

  return (
    <>
      <PageHeader
        titulo="Participantes"
        descripcion="Consulta los datos de cada usuario (teléfono, Gmail y más), cambia su color y elige a quién incluir en la programación actual."
      />
      <section className="panel">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h2 className="panel-title mb-0">Equipo</h2>
          <small className="text-muted">{incluidos} de {participantes.length} incluidos</small>
        </div>
        {participantes.length === 0 ? (
          <EstadoVacio titulo="Aún no hay participantes" texto="Los usuarios aparecen aquí cuando se registran." />
        ) : (
          <ul className="lista-participantes">
            {participantes.map((p) => (
              <TarjetaParticipante
                key={p.id}
                participante={p}
                cuenta={cuentaDe(p.id)}                                               // datos de contacto (solo admin los ve)
                totalBloques={bloques.filter((x) => x.participanteId === p.id).length} // cuántos horarios tiene
                onAlternar={alternarParticipante}
                onEliminar={eliminarParticipante}
                onColor={cambiarColorParticipante}
              />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

