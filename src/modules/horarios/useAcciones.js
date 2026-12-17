import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { calcularLibres } from '../../services/libres';
import { cabeEnLibre, cruceConEstado, describir, hayCruce, HORAS_MAX, minutosSemana } from '../../utils/horarios';
import { aMin, textoDuracion } from '../../utils/tiempo';

// Acciones compartidas por todas las vistas (validan y guardan el aviso en pantalla).
export default function useAcciones() {
  const app = useApp();
  const { esAdmin } = useAuth();
  const [mensaje, setMensaje] = useState('');
  const [advertencia, setAdvertencia] = useState(null);
  const [exito, setExito] = useState(null);
  const libres = calcularLibres(app.bloques, app.parametros);

  const avisar = (texto, detalle) => {
    setExito(null);
    setAdvertencia({ texto, detalle });
    return false;
  };

  const crear = (participante, rango) => {
    const duracion = aMin(rango.fin) - aMin(rango.inicio);
    const elegido = `Elegiste ${describir(rango)}.`;

    if (esAdmin) {
      if (hayCruce(app.bloques, participante.id, rango.dia, rango.inicio, rango.fin)) {
        setMensaje(`${describir(rango)} se cruza con otro horario de ${participante.nombre}.`);
        return false;
      }
    } else {
      if (cruceConEstado(app.bloques, participante.id, rango, 'trabajando')) {
        return avisar('Ya trabajas en este horario', `${elegido} Se cruza con un horario que ya tienes confirmado.`);
      }
      if (cruceConEstado(app.bloques, participante.id, rango, 'esperando')) {
        return avisar('Ya solicitaste este horario', `${elegido} Se cruza con una solicitud que sigue en espera.`);
      }
      if (!cabeEnLibre(libres, rango)) {
        return avisar('Este horario no está disponible', `${elegido} Selecciona una franja resaltada en el calendario.`);
      }
    }

    // Máximo semanal: cuenta lo confirmado y lo solicitado.
    const actual = minutosSemana(app.bloques, participante.id);
    if (actual + duracion > HORAS_MAX * 60) {
      const resumen = `Ya suma ${textoDuracion(actual)} entre confirmados y solicitados; este agrega ${textoDuracion(duracion)}.`;
      if (esAdmin) {
        setMensaje(`${participante.nombre} superaría el máximo de ${HORAS_MAX} h semanales. ${resumen}`);
        return false;
      }
      return avisar(`Superarías el máximo de ${HORAS_MAX} h semanales`, `${elegido} Llevas ${textoDuracion(actual)} entre confirmados y solicitados; este agrega ${textoDuracion(duracion)}.`);
    }

    setMensaje('');
    const datos = { participanteId: participante.id, ...rango };
    if (esAdmin) {
      app.asignarBloque(datos);
    } else {
      app.solicitarBloque(datos).then((ok) => {
        if (ok) setExito({ texto: 'Solicitud realizada con éxito', n: Date.now() });
      });
    }
    return true;
  };

  const mover = (id, rango) => {
    const b = app.bloques.find((x) => x.id === id);
    if (b) {
      const total = minutosSemana(app.bloques, b.participanteId, id) + aMin(rango.fin) - aMin(rango.inicio);
      if (total > HORAS_MAX * 60) {
        setMensaje(`Ese cambio dejaría a la persona con ${textoDuracion(total)} semanales; el máximo es ${HORAS_MAX} h.`);
        return false;
      }
    }
    const ok = app.modificarBloqueAdmin(id, rango);
    setMensaje(ok ? '' : `${describir(rango)} se cruza con otro horario de la misma persona.`);
    return ok;
  };

  const quitar = (id) => {
    if (esAdmin) app.quitarBloqueAdmin(id); else app.eliminarBloque(id);
  };

  const cerrarAdvertencia = () => setAdvertencia(null);
  const cerrarExito = () => setExito(null);

  return { mensaje, setMensaje, advertencia, cerrarAdvertencia, exito, cerrarExito, libres, crear, mover, quitar };
}
