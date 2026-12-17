// Selector de color: una paleta rápida de botones más un selector libre (rueda de color del navegador).
import { COLORES } from '../../data/mock';

// Paleta rápida + selector libre. Cambia el color con el que se ve a la persona en todo el sistema.
export default function SelectorColor({ color, onCambiar }) {
  const actual = color.toLowerCase(); // se compara en minúsculas para no fallar por mayúsculas
  return (
    <div className="chips-row" role="group" aria-label="Color del usuario">
      {COLORES.map((c) => (
        <button
          key={c}
          type="button"
          className={`swatch ${actual === c.toLowerCase() ? 'is-active' : ''}`}
          style={{ background: c }}
          aria-label={`Color ${c}`}
          aria-pressed={actual === c.toLowerCase()}
          onClick={() => onCambiar(c)}
        />
      ))}
      {/* Input de tipo color: el navegador muestra su propio selector de colores. */}
      <label className="swatch swatch-custom" title="Elegir otro color">
        <input type="color" value={color} aria-label="Elegir otro color" onChange={(e) => onCambiar(e.target.value)} />
        <i className="bi bi-palette" aria-hidden="true" />
      </label>
    </div>
  );
}

