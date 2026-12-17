import { useRef, useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import PersonaChip from '../../components/common/PersonaChip';
import EstadoVacio from '../../components/common/EstadoVacio';
import { useApp } from '../../context/AppContext';
import { calcularCruce } from '../../services/cruce';
import { aMin, textoDuracion } from '../../utils/tiempo';
import PanelParametros from './PanelParametros';
import CuadriculaResultados from './CuadriculaResultados';
import ListaResultados from './ListaResultados';

export default function ResultadosPage() {
  const { participantes, bloques, parametros } = useApp();
  const [buscado, setBuscado] = useState(false);
  const zonaResultados = useRef(null);

  const incluidos = participantes.filter((p) => p.incluido);
  const faltaConfig =
    incluidos.length === 0 || parametros.dias.length === 0 || aMin(parametros.fin) <= aMin(parametros.inicio);
  const coincidencias = faltaConfig ? [] : calcularCruce(participantes, bloques, parametros);

  // Solo baja la página hasta los resultados (que ya están calculados con los parámetros actuales).
  const buscar = () => {
    setBuscado(true);
    const sinMovimiento = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      zonaResultados.current?.scrollIntoView({ behavior: sinMovimiento ? 'auto' : 'smooth', block: 'start' });
      zonaResultados.current?.focus({ preventScroll: true });
    });
  };

  return (
    <>
      <PageHeader titulo="Resultados" descripcion="Define cuándo buscar y revisa los momentos en los que todo el personal seleccionado está libre." />

      <PanelParametros onBuscar={buscar} />

      <section ref={zonaResultados} tabIndex={-1} className="resultados-zona" aria-label="Resultados de la búsqueda">
        <h2 className="h4 mb-3">Coincidencias</h2>

        {buscado && (
          <div className="alert alert-success d-flex align-items-center gap-2 py-2" role="status">
            <i className="bi bi-check-circle-fill" aria-hidden="true" />Mostrando resultados
          </div>
        )}

        {faltaConfig ? (
          <EstadoVacio titulo="Falta completar la búsqueda" texto="Incluye al menos a una persona en Participantes, elige un día arriba y revisa que el rango horario sea válido." />
        ) : (
          <>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-4">
              <span className="text-muted me-1">Disponibles juntos:</span>
              {incluidos.map((p) => <PersonaChip key={p.id} nombre={p.nombre} color={p.color} />)}
              <span className="text-muted ms-2">Turnos de al menos {textoDuracion(parametros.duracionMin)}</span>
            </div>

            {coincidencias.length === 0 ? (
              <EstadoVacio icono="bi-calendar-x" titulo="No hay horas libres en común" texto="Prueba con una duración menor, más días o menos participantes." />
            ) : (
              <div className="row g-4">
                <div className="col-xl-8">
                  <section className="panel panel-calendar">
                    <h2 className="panel-title">Cuadrícula semanal</h2>
                    <CuadriculaResultados coincidencias={coincidencias} parametros={parametros} />
                  </section>
                </div>
                <div className="col-xl-4">
                  <section className="panel">
                    <h2 className="panel-title">Por día</h2>
                    <ListaResultados coincidencias={coincidencias} parametros={parametros} />
                  </section>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
