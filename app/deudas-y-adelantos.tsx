import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaEvento, rutaEvento } from '../src/components/FilaEvento';
import { FilaChofer } from '../src/components/flota/Filas';
import { Estadistica } from '../src/components/inicio/Piezas';
import { Aparece, Aviso, BotonRedondo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { leerAjuste } from '../src/db/ajustes';
import { listarChoferes, type ChoferResumen } from '../src/db/choferes';
import { listarEventos, type Evento } from '../src/db/historial';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { NOMBRE } from '../src/theme';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';
import { mandarWhatsApp } from '../src/ui/whatsapp';

type Filtro = 'deuda' | 'favor' | 'todos';

/** Deudas y adelantos (HU-04): quién debe, quién tiene saldo a favor y los últimos movimientos de cuenta. */
export default function DeudasYAdelantos() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { ocultarMontos } = usePreferencias();
  const { opciones, avisar } = useDialogos();
  const { esTablet, columnas, anchoUtil } = useDiseno();
  const [choferes, setChoferes] = useState<ChoferResumen[] | null>(null);
  const [movs, setMovs] = useState<Evento[]>([]);
  const [filtro, setFiltro] = useState<Filtro>('deuda');
  const hoy = hoyISO();
  const m = (n: number) => (ocultarMontos ? '•••' : formatearMonto(n));

  const cargar = useCallback(async () => {
    const [c, e] = await Promise.all([listarChoferes(db, hoyISO()), listarEventos(db, { filtro: 'cuenta', limite: 8 })]);
    setChoferes(c);
    setMovs(e);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function whatsapp(c: ChoferResumen) {
    const flota = (await leerAjuste(db, 'flota_nombre')) ?? NOMBRE;
    const texto = c.saldo > 0 ? `Hola ${c.nombre.split(' ')[0]}, te escribo de ${flota}. Tu saldo pendiente es de ${formatearMonto(c.saldo)}. Cualquier duda, avísame.` : `Hola ${c.nombre.split(' ')[0]}, te escribo de ${flota}. Tienes ${formatearMonto(-c.saldo)} a favor para tu próxima liquidación.`;
    const motivo = await mandarWhatsApp(c, texto);
    if (motivo) void avisar({ titulo: 'No se puede mandar', mensaje: motivo, tipo: 'aviso' });
  }

  function menu(c: ChoferResumen) {
    opciones(c.nombre, [
      { icono: 'person', texto: 'Ver cuenta', onPress: () => router.push(`/chofer/${c.id}`) },
      ...(puede('registrar')
        ? [
            { icono: 'checkmark-done' as const, texto: 'Registrar pago', onPress: () => router.push({ pathname: '/saldo', params: { chofer: String(c.id), tipo: 'pago' } }) },
            { icono: 'cash' as const, texto: 'Dar adelanto', onPress: () => router.push({ pathname: '/saldo', params: { chofer: String(c.id), tipo: 'adelanto' } }) },
          ]
        : []),
      { icono: 'logo-whatsapp', texto: 'Mandar saldo por WhatsApp', onPress: () => void whatsapp(c) },
    ]);
  }

  const conDeuda = choferes?.filter((c) => c.saldo > 0.004) ?? [];
  const aFavor = choferes?.filter((c) => c.saldo < -0.004) ?? [];
  const lista = (filtro === 'deuda' ? conDeuda : filtro === 'favor' ? aFavor : (choferes ?? [])).slice().sort((a, b) => b.saldo - a.saldo);
  const total = conDeuda.reduce((s, c) => s + c.saldo, 0);

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Deudas y adelantos"
          subtitulo={choferes ? `${conDeuda.length} choferes deben ${m(total)}` : 'Cuentas de los choferes'}
          acciones={puede('registrar') ? <BotonRedondo icono="add" etiqueta="Nuevo adelanto o pago" onPress={() => router.push('/saldo')} /> : null}
        />
      }
      barra="deudas"
    >
      {!choferes ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.l} curva className="gap-m">
              <View className="flex-row gap-m">
                <Estadistica icono="trending-up" valor={m(total)} etiqueta="te deben" />
                <Estadistica icono="gift" valor={m(-aFavor.reduce((s, c) => s + c.saldo, 0))} etiqueta="a favor de choferes" oscuro />
              </View>
              <Chips
                opciones={[
                  { valor: 'deuda', texto: 'Con deuda', contador: conDeuda.length },
                  { valor: 'favor', texto: 'A favor', contador: aFavor.length },
                  { valor: 'todos', texto: 'Todos', contador: choferes.length },
                ]}
                valor={filtro}
                onCambiar={setFiltro}
                etiqueta="Filtrar"
              />
            </Hoja>
          </Aparece>
          {lista.length === 0 ? (
            <Aviso titulo={filtro === 'deuda' ? 'Nadie debe' : 'Sin choferes'} mensaje={filtro === 'deuda' ? 'Todas las cuentas están al día.' : 'No hay choferes en este filtro.'} imagen={imagenes.vacios.saldos} />
          ) : esTablet ? (
            <View className="flex-row flex-wrap gap-m">
              {lista.map((c, i) => (
                <Aparece key={c.id} indice={i} style={{ width: anchoCelda(anchoUtil, columnas, 12) }}>
                  <Hoja relleno={espacios.m}>
                    <FilaChofer chofer={c} hoy={hoy} oculto={ocultarMontos} onMenu={() => menu(c)} />
                  </Hoja>
                </Aparece>
              ))}
            </View>
          ) : (
            <Aparece indice={1}>
              <Hoja relleno={espacios.m}>
                {lista.map((c, i) => (
                  <View key={c.id}>
                    {i > 0 ? <Separador /> : null}
                    <FilaChofer chofer={c} hoy={hoy} oculto={ocultarMontos} onMenu={() => menu(c)} />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          )}
          <Aparece indice={2} className="gap-m">
            <TituloSeccion titulo="Últimos adelantos y pagos" accion="Historial" onAccion={() => router.push('/historial')} />
            {movs.length === 0 ? (
              <Aviso titulo="Sin movimientos" mensaje="Los adelantos, deudas y pagos aparecen aquí." imagen={imagenes.vacios.saldos} />
            ) : (
              <Hoja relleno={espacios.m}>
                {movs.map((e, i) => {
                  const ruta = rutaEvento(e);
                  return (
                    <View key={e.clave}>
                      {i > 0 ? <Separador /> : null}
                      <FilaEvento evento={e} ocultarMonto={ocultarMontos} onPress={ruta ? () => router.push(ruta as never) : undefined} />
                    </View>
                  );
                })}
              </Hoja>
            )}
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
