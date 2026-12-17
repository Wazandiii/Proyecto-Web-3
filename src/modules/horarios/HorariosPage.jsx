// Pantalla principal de Horarios. Tiene dos versiones: la del empleado (sus horarios, compañeros y solicitudes)
// y la del administrador (un empleado, varios empleados y solicitudes). Según el rol cambian las pestañas.
import { useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import EstadoVacio from '../../components/common/EstadoVacio';
import SelectorVistas from '../../components/common/SelectorVistas';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import useAcciones from './useAcciones';
import LeyendaEstados from './LeyendaEstados';
import AvisosAdmin from './AvisosAdmin';
import AdvertenciaHorario from './AdvertenciaHorario';
import AvisoExito from './AvisoExito';
import UsuarioMisHorarios from './vistas/UsuarioMisHorarios';
import UsuarioCompaneros from './vistas/UsuarioCompaneros';
import UsuarioSolicitudes from './vistas/UsuarioSolicitudes';
import AdminEmpleado from './vistas/AdminEmpleado';
import AdminVarios from './vistas/AdminVarios';
import AdminSolicitudes from './vistas/AdminSolicitudes';

// Pestañas del empleado. `ayuda` es la explicación que aparece debajo del título.
const VISTAS_USUARIO = [
  { id: 'mios', texto: 'Mis horarios', icono: 'bi-person', ayuda: 'Arrastra el cursor sobre el calendario para elegir tu horario. Si está libre queda en espera hasta que el administrador lo confirme.' },
  { id: 'companeros', texto: 'Compañeros', icono: 'bi-people', ayuda: 'Elige a uno o más compañeros para ver cuándo trabajan.' },
  { id: 'solicitudes', texto: 'Mis solicitudes', icono: 'bi-send', ayuda: 'Sigue el estado de tus pedidos y las novedades del administrador.' },
];

// Pestañas del administrador.
const VISTAS_ADMIN = [
  { id: 'empleado', texto: 'Un empleado', icono: 'bi-person', ayuda: 'Revisa y ajusta los horarios de una persona, o asígnale uno nuevo.' },
  { id: 'varios', texto: 'Varios empleados', icono: 'bi-people', ayuda: 'Compara los horarios de varias personas a la vez.' },
  { id: 'solicitudes', texto: 'Solicitudes', icono: 'bi-inbox', ayuda: 'Acepta o ajusta los pedidos del equipo.' },
];

export default function HorariosPage() {
  const { usuario, esAdmin } = useAuth();
  const app = useApp();
  const { participantes, bloques, avisos } = app;
  const acciones = useAcciones();              // lógica compartida por todas las vistas
  const base = esAdmin ? VISTAS_ADMIN : VISTAS_USUARIO;
  const [vista, setVista] = useState(base[0].id); // pestaña activa

  // Para el empleado, "yo" es su propio participante. El administrador no tiene uno.
  const yo = esAdmin ? null : participantes.find((p) => p.id === usuario.participanteId);

  // Si no hay nada que mostrar (sin participantes o sin perfil), se muestra un mensaje.
  if (esAdmin ? participantes.length === 0 : !yo) {
    return (
      <>
        <PageHeader titulo="Horarios" descripcion="Pide y revisa los horarios de trabajo." />
        <EstadoVacio titulo={esAdmin ? 'Aún no hay participantes' : 'Tu cuenta no tiene un perfil'}
          texto={esAdmin ? 'Los usuarios aparecen aquí cuando se registran.' : 'Pide al administrador que revise tu acceso.'} />
      </>
    );
  }

  // Cuántas solicitudes están en espera (para el contador de la pestaña "Solicitudes").
  const enEspera = bloques.filter((b) => b.estado === 'esperando' && (esAdmin || b.participanteId === yo.id)).length;
  const vistas = base.map((v) => (v.id === 'solicitudes' ? { ...v, contador: enEspera } : v));
  const actual = vistas.find((v) => v.id === vista);
  // Avisos del administrador que el empleado todavía no ha visto.
  const avisosSinVer = yo ? avisos.filter((a) => a.participanteId === yo.id && !a.visto) : [];

  // Cambia de pestaña y limpia los mensajes que quedaron de la anterior.
  const irA = (id) => { setVista(id); acciones.setMensaje(''); acciones.cerrarAdvertencia(); acciones.cerrarExito(); };

  return (
    <>
      {/* La leyenda de colores no aparece en "Solicitudes" porque esa vista es solo lista. */}
      <PageHeader titulo="Horarios" descripcion={actual.ayuda}>
        {vista !== 'solicitudes' && <LeyendaEstados />}
      </PageHeader>

      <SelectorVistas vistas={vistas} activa={vista} onCambiar={irA} />

      {!esAdmin && vista !== 'solicitudes' && (
        <AvisosAdmin avisos={avisosSinVer} onEntendido={() => app.marcarAvisosVistos(yo.id)} />
      )}

      {/* Mensaje de error o aviso general (cruces, máximo de horas...). */}
      {acciones.mensaje && (
        <div className="alert alert-warning d-flex justify-content-between align-items-center py-2" role="alert">
          <span>{acciones.mensaje}</span>
          <button type="button" className="btn-close" aria-label="Cerrar aviso" onClick={() => acciones.setMensaje('')} />
        </div>
      )}

      {/* Muestra solo la vista que corresponde a la pestaña activa. */}
      {!esAdmin && vista === 'mios' && <UsuarioMisHorarios yo={yo} acciones={acciones} />}
      {!esAdmin && vista === 'companeros' && <UsuarioCompaneros yo={yo} acciones={acciones} />}
      {!esAdmin && vista === 'solicitudes' && <UsuarioSolicitudes yo={yo} acciones={acciones} irA={irA} />}

      {esAdmin && vista === 'empleado' && <AdminEmpleado acciones={acciones} />}
      {esAdmin && vista === 'varios' && <AdminVarios acciones={acciones} irA={irA} />}
      {esAdmin && vista === 'solicitudes' && <AdminSolicitudes acciones={acciones} />}

      {/* Ventanas emergentes: advertencias (con "Entendido") y confirmación de éxito. */}
      <AdvertenciaHorario advertencia={acciones.advertencia} onCerrar={acciones.cerrarAdvertencia} />
      <AvisoExito exito={acciones.exito} onCerrar={acciones.cerrarExito} />
    </>
  );
}

