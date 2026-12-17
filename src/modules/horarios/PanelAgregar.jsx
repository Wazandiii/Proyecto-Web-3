// Panel con dos pestañas para agregar horarios: a mano (formulario) o importando un PDF.
import { useState } from 'react';
import FormularioManual from './FormularioManual';
import ImportarPdf from './ImportarPdf';

const PESTANAS = [
  { id: 'manual', texto: 'Manual' },
  { id: 'pdf', texto: 'Importar PDF' },
];

export default function PanelAgregar({ titulo, textoBoton, onAgregar, inicial }) {
  const [pestana, setPestana] = useState('manual');
  return (
    <section className="panel">
      <h2 className="panel-title">{titulo}</h2>
      <ul className="nav nav-tabs mb-3">
        {PESTANAS.map((t) => (
          <li className="nav-item" key={t.id}>
            <button type="button" className={`nav-link ${pestana === t.id ? 'active' : ''}`} onClick={() => setPestana(t.id)}>{t.texto}</button>
          </li>
        ))}
      </ul>
      {pestana === 'manual' ? <FormularioManual onAgregar={onAgregar} textoBoton={textoBoton} inicial={inicial} /> : <ImportarPdf />}
    </section>
  );
}

