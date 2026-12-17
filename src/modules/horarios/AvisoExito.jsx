// Aviso breve de confirmación (por ejemplo "Solicitud realizada con éxito").
// Aparece arriba a la derecha y se cierra solo a los 4 segundos.
import { useEffect } from 'react';

export default function AvisoExito({ exito, onCerrar }) {
  // Cada vez que llega un nuevo éxito, reinicia el temporizador de 4 segundos.
  useEffect(() => {
    if (!exito) return undefined;
    const t = setTimeout(onCerrar, 4000);
    return () => clearTimeout(t); // si cambia antes, cancela el temporizador anterior
  }, [exito]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!exito) return null;
  return (
    <div className="toast-container position-fixed top-0 end-0 p-3" style={{ zIndex: 1090 }}>
      <div className="toast show align-items-center text-bg-success border-0" role="status" aria-live="polite" aria-atomic="true">
        <div className="d-flex">
          <div className="toast-body">
            <i className="bi bi-check-circle-fill me-2" aria-hidden="true" />{exito.texto}
          </div>
          <button type="button" className="btn-close btn-close-white me-2 m-auto" aria-label="Cerrar" onClick={onCerrar} />
        </div>
      </div>
    </div>
  );
}

