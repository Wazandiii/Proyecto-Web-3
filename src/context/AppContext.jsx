// Contexto de la aplicación: reúne las acciones que cambian datos (solicitar, aceptar, borrar horarios,
// cambiar colores, guardar parámetros...). Cada acción llama a la API y, al terminar, vuelve a cargar
// los datos desde el servidor, así la pantalla siempre refleja lo que hay en MySQL.
import { createContext, useContext, useMemo, useRef } from 'react';
import { hayCruce } from '../utils/horarios';
import { api } from '../services/api';
import { useUsuarios } from './UsuariosContext';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const { usuarios, avisos, setAvisos, parametros, setParametros, cargar, cerrarSesion, errorApi, setErrorApi } = useUsuarios();
  // Guarda el temporizador de guardado de parámetros (para reiniciarlo si el usuario sigue escribiendo).
  const temporizador = useRef(null);

  // Participantes = usuarios que trabajan turnos (todos menos el administrador).
  // useMemo: solo recalcula cuando cambia la lista de usuarios.
  const participantes = useMemo(() => usuarios.filter((u) => !u.esAdmin), [usuarios]);
  // Lista plana de todos los horarios, armada a partir del vector `horarios` de cada usuario.
  const bloques = useMemo(() => participantes.flatMap((u) => u.horarios), [participantes]);

  // Ejecuta un cambio en el servidor y vuelve a leer los datos. Devuelve true si salió bien.
  // Si falla (cruce, máximo semanal, sesión vencida...) muestra el motivo y deja la pantalla como está en la base.
  const mutar = async (accion) => {
    try {
      await accion();
      setErrorApi('');
      await cargar();
      return true;
    } catch (e) {
      if (e.estado === 401) { cerrarSesion(); return false; }   // sesión vencida: fuera
      setErrorApi(e.message);                                    // muestra el motivo del rechazo
      try { await cargar(); } catch { /* sin conexión: se queda lo último que se vio */ }
      return false;
    }
  };

  const value = {
    participantes, bloques, parametros, avisos, errorApi,
    cerrarError: () => setErrorApi(''),

    // Participantes (solo administrador)
    eliminarParticipante: (id) => mutar(() => api.quitarUsuario(id)),
    cambiarColorParticipante: (id, color) => mutar(() => api.editarUsuario(id, { color })),
    // Activa o desactiva a un empleado en la programación (invierte el valor actual).
    alternarParticipante: (id) => {
      const p = participantes.find((x) => x.id === id);
      return p ? mutar(() => api.editarUsuario(id, { incluido: !p.incluido })) : Promise.resolve(false);
    },

    // Horarios · usuario (queda "esperando") y administrador (queda confirmado y avisa al empleado).
    // El servidor decide el estado según quién lo pide y repite todas las validaciones.
    solicitarBloque: ({ participanteId, ...rango }) => mutar(() => api.crearHorario({ usuarioId: participanteId, ...rango })),
    asignarBloque: ({ participanteId, ...rango }) => mutar(() => api.crearHorario({ usuarioId: participanteId, ...rango })),
    eliminarBloque: (id) => mutar(() => api.quitarHorario(id)),
    quitarBloqueAdmin: (id) => mutar(() => api.quitarHorario(id)),
    // Acepta una solicitud en espera (si el bloque existe y está esperando).
    aceptarBloque: (id) => {
      const b = bloques.find((x) => x.id === id);
      return b?.estado === 'esperando' ? mutar(() => api.aceptarHorario(id)) : Promise.resolve(false);
    },
    // Sin argumento acepta todas las solicitudes; con un id, solo las de esa persona.
    aceptarTodos: (participanteId = null) => {
      const hay = bloques.some((x) => x.estado === 'esperando' && (participanteId === null || x.participanteId === participanteId));
      return hay ? mutar(() => api.aceptarTodos(participanteId)) : Promise.resolve(false);
    },
    // Devuelve enseguida si el cambio es posible (para que el calendario sepa si revertir el arrastre)
    // y lo guarda en segundo plano; si el servidor lo rechaza, la pantalla vuelve a lo que hay en la base.
    modificarBloqueAdmin: (id, nuevo) => {
      const b = bloques.find((x) => x.id === id);
      if (!b) return false;
      if (hayCruce(bloques, b.participanteId, nuevo.dia, nuevo.inicio, nuevo.fin, id)) return false;
      if (nuevo.dia === b.dia && nuevo.inicio === b.inicio && nuevo.fin === b.fin) return true; // no hay cambio real
      mutar(() => api.moverHorario(id, nuevo));
      return true;
    },
    // Marca los avisos de un empleado como vistos: primero en pantalla (rápido) y luego en el servidor.
    marcarAvisosVistos: (participanteId) => {
      setAvisos((prev) => prev.map((a) => (a.participanteId === participanteId ? { ...a, visto: true } : a)));
      api.avisosVistos().catch(() => {});
    },

    // Parámetros: se ven al instante y se guardan en MySQL poco después de dejar de escribir.
    // (Espera 400 ms desde la última tecla: "debounce". Evita una petición por cada letra.)
    actualizarParametros: (parcial) => {
      const nuevos = { ...parametros, ...parcial };
      setParametros(nuevos);
      clearTimeout(temporizador.current);
      temporizador.current = setTimeout(() => {
        api.guardarParametros(nuevos).catch((e) => setErrorApi(e.message));
      }, 400);
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

