import { useState } from 'react';

// Solo interfaz. Conectar aquí el servicio que lee el PDF (recibe el File en onImportar).
export default function ImportarPdf({ onImportar = () => {} }) {
  const [archivo, setArchivo] = useState(null);
  const [listo, setListo] = useState(false);

  const elegir = (e) => {
    setArchivo(e.target.files?.[0] ?? null);
    setListo(false);
  };

  const importar = () => {
    onImportar(archivo);
    setListo(true);
  };

  return (
    <div>
      <label htmlFor="pdf" className="dropzone">
        <i className="bi bi-file-earmark-pdf" />
        <span className="fw-semibold">{archivo ? archivo.name : 'Elige un archivo PDF'}</span>
        <small className="text-muted">Tu horario de clases o turnos, sin escribirlo a mano</small>
      </label>
      <input id="pdf" type="file" accept="application/pdf" className="visually-hidden" onChange={elegir} />
      <button type="button" className="btn btn-primary w-100 mt-3" disabled={!archivo} onClick={importar}>
        Importar horario
      </button>
      {listo && (
        <p className="small text-muted mt-3 mb-0">
          Archivo recibido. La lectura del PDF se conecta al servicio de importación.
        </p>
      )}
    </div>
  );
}
