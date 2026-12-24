/** Lista de asignaciones (vigentes y pasadas) con su menú: terminar hoy o borrar si no tiene entregas. */
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { borrarAsignacion, terminarAsignacion, type Asignacion } from '../../db/asignaciones';
import { fechaCorta } from '../../lib/fechas';
import { formatearMonto, hoyISO } from '../../lib/format';
import { nombreTurno } from '../../lib/flota';
import { imagenTipo } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { Avatar, Hoja, Insignia, OpcionHoja, Separador, useDialogos } from '../ui';

const pacto = (a: Asignacion) => (a.modalidad === 'porcentaje' ? `chofer ${a.porcentaje_conductor} %` : `cuota ${formatearMonto(a.cuota)}`);

type Props = {
  asignaciones: Asignacion[];
  /** «vehiculo» muestra el chofer; «chofer» muestra el vehículo. */
  ver: 'vehiculo' | 'chofer';
  /** Si se puede terminar o borrar. */
  editable: boolean;
  onCambio: () => void;
};

export function ListaAsignaciones({ asignaciones, ver, editable, onCambio }: Props) {
  const db = useSQLiteContext();
  const { opciones, confirmar, avisar, toast } = useDialogos();
  const hoy = hoyISO();
  const vigente = (a: Asignacion) => a.desde <= hoy && (!a.hasta || a.hasta >= hoy);

  async function terminar(a: Asignacion) {
    const ok = await confirmar({
      titulo: `¿Terminar la asignación de ${a.chofer}?`,
      mensaje: `Deja de manejar ${a.placa} desde mañana. Sus entregas y su saldo se conservan.`,
      icono: 'stop-circle-outline',
      textoAceptar: 'Terminar hoy',
    });
    if (!ok) return;
    try {
      await terminarAsignacion(db, a.id, hoy);
      toast({ texto: 'Asignación terminada', icono: 'checkmark-circle' });
      onCambio();
    } catch (e) {
      void avisar({ titulo: 'No se pudo terminar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  async function borrar(a: Asignacion) {
    const ok = await confirmar({ titulo: '¿Borrar esta asignación?', mensaje: '¿Seguro que quieres borrarla? Esta acción no se puede deshacer.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true });
    if (!ok) return;
    try {
      await borrarAsignacion(db, a.id);
      toast({ texto: 'Asignación borrada', icono: 'trash' });
      onCambio();
    } catch (e) {
      void avisar({ titulo: 'No se pudo borrar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  function menu(a: Asignacion) {
    opciones(`${a.placa} · ${a.chofer}`, [
      ...(vigente(a) && !a.hasta ? [{ icono: 'stop-circle' as const, texto: 'Terminar hoy', detalle: 'El vehículo queda libre en este turno', onPress: () => void terminar(a) }] : []),
      { icono: 'trash', texto: 'Borrar', detalle: 'Solo si no tiene entregas', peligro: true, onPress: () => void borrar(a) },
    ]);
  }

  return (
    <Hoja relleno={espacios.m}>
      {asignaciones.map((a, i) => {
        const activa = vigente(a);
        const periodo = `${fechaCorta(a.desde)}${a.hasta ? ` al ${fechaCorta(a.hasta)}` : ' en adelante'}`;
        return (
          <View key={a.id}>
            {i > 0 ? <Separador /> : null}
            <OpcionHoja
              icono="person"
              inicio={ver === 'vehiculo' ? <Avatar nombre={a.chofer} apagado={!activa} /> : undefined}
              imagen={ver === 'chofer' ? imagenTipo(a.tipo) : undefined}
              texto={ver === 'vehiculo' ? a.chofer : `${a.placa} · ${a.modelo}`}
              detalle={`${nombreTurno(a.turno)} · ${pacto(a)} · ${periodo}`}
              derecha={<Insignia texto={activa ? 'Vigente' : a.desde > hoy ? 'Próxima' : 'Terminada'} tono={activa ? 'exito' : 'neutro'} />}
              onPress={editable ? () => menu(a) : undefined}
            />
          </View>
        );
      })}
    </Hoja>
  );
}
