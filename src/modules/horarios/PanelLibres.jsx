// Lista de franjas libres agrupadas por día. Cada una tiene un botón "Postular" para pedirla.
import { DIAS } from '../../data/mock';
import { aMin, textoDuracion } from '../../utils/tiempo';

export default function PanelLibres({ libres, onElegir }) {
  // Solo muestra los días que tienen al menos una franja libre.
  const dias = DIAS.filter((d) => libres.some((l) => l.dia === d.id));

  return (
    <section className="panel">
      <h2 className="panel-title">Horarios libres</h2>
      {dias.length === 0 ? (
        <p className="text-muted small mb-0">
          No hay franjas libres por ahora. Vuelve más tarde o consulta al administrador.
        </p>
      ) : (
        <div className="lista-scroll">
          {dias.map((d) => (
            <div key={d.id} className="dia-bloque">
              <h3 className="dia-nombre">{d.largo}</h3>
              {libres.filter((l) => l.dia === d.id).map((l) => (
                <div key={l.inicio} className="libre-fila">
                  <span>
                    <strong>{l.inicio} a {l.fin}</strong>
                    <small className="text-muted ms-2">{textoDuracion(aMin(l.fin) - aMin(l.inicio))}</small>
                  </span>
                  <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => onElegir(l)}>Postular</button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

