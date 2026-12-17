// Lista de coincidencias agrupadas por día, con las personas disponibles en cada franja.
import PersonaChip from '../../components/common/PersonaChip';
import { DIAS } from '../../data/mock';

export default function ListaResultados({ coincidencias, parametros }) {
  // Solo muestra los días elegidos, en el orden de DIAS (lunes primero).
  const dias = DIAS.filter((d) => parametros.dias.includes(d.id));

  return (
    <div className="lista-resultados">
      {dias.map((d) => {
        const delDia = coincidencias.filter((c) => c.dia === d.id);
        return (
          <section key={d.id} className="dia-bloque">
            <h3 className="dia-nombre">{d.largo}</h3>
            {delDia.length === 0 ? (
              <p className="text-muted small mb-0">Sin coincidencias.</p>
            ) : (
              delDia.map((c) => (
                <div key={c.inicio} className="coincidencia">
                  <span className="rango">{c.inicio} a {c.fin}</span>
                  <span className="personas">
                    {c.personas.map((p) => <PersonaChip key={p.id} nombre={p.nombre} color={p.color} />)}
                  </span>
                </div>
              ))
            )}
          </section>
        );
      })}
    </div>
  );
}

