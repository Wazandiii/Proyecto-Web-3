// "Hook" con las acciones de horarios que comparten todas las vistas. Un hook es una función que usa
// estado de React (useState) y puede ser reutilizada por varios componentes.
// Antes de llamar al servidor, revisa las reglas en el navegador para dar un mensaje rápido.
// El servidor vuelve a validar todo, así que esta revisión es solo para la experiencia del usuario.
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
  const [mensaje, setMensaje] = useState('');        // aviso sencillo (barra amarilla arriba)
  const [advertencia, setAdvertencia] = useState(null); // ventana de advertencia con detalle
  const [exito, setExito] = useState(null);          // ventana de "solicitud realizada"
  // Franjas libres calculadas con los datos actuales.
  const libres = calcularLibres(app.bloques, app.parametros);

  // Muestra una advertencia con título y detalle. Siempre devuelve false (para usarlo como "return avisar(...)").
  const avisar = (texto, detalle) => {
    setExito(null);
    setAdvertencia({ texto, detalle });
    return false;
  };

  // Intenta crear un horario para `participante` en `rango`. Devuelve true si se envió.
  const crear = (participante, rango) => {
    const duracion = aMin(rango.fin) - aMin(rango.inicio);
    const elegido = `Elegiste ${describir(rango)}.`;

    if (esAdmin) {
      // El administrador solo revisa que no haya cruce con otro horario de la persona.
      if (hayCruce(app.bloques, participante.id, rango.dia, rango.inicio, rango.fin)) {
        setMensaje(`${describir(rango)} se cruza con otro horario de ${participante.nombre}.`);
        return false;
      }
    } else {
      // El empleado tiene más reglas: no cruzar confirmados, no repetir solicitudes, y caer en una franja libre.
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

    // Todo bien: se envía. El administrador asigna (queda confirmado); el empleado solicita (queda en espera).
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

  // Mueve o estira un horario existente (arrastre en el calendario del administrador).
  const mover = (id, rango) => {
    const b = app.bloques.find((x) => x.id === id);
    if (b) {
      // Revisa el máximo semanal sin contar el bloque que se está moviendo.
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

  // Quita un horario: el administrador lo borra; el empleado solo cancela su solicitud.
  const quitar = (id) => {
    if (esAdmin) app.quitarBloqueAdmin(id); else app.eliminarBloque(id);
  };

  const cerrarAdvertencia = () => setAdvertencia(null);
  const cerrarExito = () => setExito(null);

  // Todo lo que las vistas necesitan, en un solo objeto.
  return { mensaje, setMensaje, advertencia, cerrarAdvertencia, exito, cerrarExito, libres, crear, mover, quitar };
}

