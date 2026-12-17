// Formulario para escribir un horario a mano: día, hora de inicio y hora de fin.
// `inicial` permite llenarlo con un valor que venga de otra parte (por ejemplo, una franja libre elegida).
import { useState } from 'react';
import { DIAS } from '../../data/mock';
import { aMin } from '../../utils/tiempo';

export default function FormularioManual({ onAgregar, textoBoton = 'Solicitar horario', inicial }) {
  const [dia, setDia] = useState(inicial?.dia ?? 1);
  const [inicio, setInicio] = useState(inicial?.inicio ?? '08:00');
  const [fin, setFin] = useState(inicial?.fin ?? '10:00');
  const invalido = aMin(fin) <= aMin(inicio);

  // Envía el horario (solo si las horas son válidas). El día se convierte a número.
  const enviar = (e) => {
    e.preventDefault();
    if (!invalido) onAgregar({ dia: Number(dia), inicio, fin });
  };

  return (
    <form onSubmit={enviar}>
      <label htmlFor="dia" className="form-label">Día</label>
      <select id="dia" className="form-select mb-3" value={dia} onChange={(e) => setDia(e.target.value)}>
        {DIAS.map((d) => <option key={d.id} value={d.id}>{d.largo}</option>)}
      </select>
      <div className="row g-2 mb-3">
        <div className="col">
          <label htmlFor="desde" className="form-label">Desde</label>
          <input id="desde" type="time" className="form-control" value={inicio} onChange={(e) => setInicio(e.target.value)} />
        </div>
        <div className="col">
          <label htmlFor="hasta" className="form-label">Hasta</label>
          <input id="hasta" type="time" className={`form-control ${invalido ? 'is-invalid' : ''}`} value={fin} onChange={(e) => setFin(e.target.value)} />
        </div>
      </div>
      {invalido && <p className="text-danger small">La hora final debe ser posterior a la inicial.</p>}
      <button type="submit" className="btn btn-primary w-100" disabled={invalido}>{textoBoton}</button>
    </form>
  );
}

