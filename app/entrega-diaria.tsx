import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaDelDiaItem } from '../src/components/entrega/FilaDelDia';
import { Estadistica } from '../src/components/inicio/Piezas';
import { Aparece, Aviso, BotonDegradado, Cargando, Chips, EncabezadoApp, FilaDeslizable, Hoja, Pantalla, SelectorFecha, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { cargaDelDia, guardarEntrega, marcarLibresPendientes, type FilaDelDia } from '../src/db/entregas';
import { tituloDia } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { MENSAJES } from '../src/lib/flota';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

type Filtro = 'todas' | 'pendientes' | 'registradas';

/** Entrega diaria (HU-02): las asignaciones del día con lo pactado, lo entregado y la diferencia. */
export default function EntregaDiaria() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { usuario, puede } = useSesion();
  const { ocultarMontos } = usePreferencias();
  const { confirmar, avisar, toast, opciones } = useDialogos();
  const hoy = hoyISO();
  const [fecha, setFecha] = useState<string>(hoy);
  const [filas, setFilas] = useState<FilaDelDia[] | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [refrescando, setRefrescando] = useState(false);
  const m = (n: number) => (ocultarMontos ? '•••' : formatearMonto(n));

  const cargar = useCallback(async () => {
    setFilas(await cargaDelDia(db, fecha));
  }, [db, fecha]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const abrir = (f: FilaDelDia) => router.push({ pathname: '/entrega', params: { asignacion: String(f.id), fecha } });

  async function registrarRapido(f: FilaDelDia, libre: boolean) {
    if (f.entrega?.liquidacion_id) return void avisar({ titulo: 'Ya está liquidada', mensaje: MENSAJES.rp05, tipo: 'aviso' });
    if (!libre && f.modalidad === 'porcentaje') return abrir(f);
    try {
      await guardarEntrega(db, { asignacion_id: f.id, fecha, pactado: f.cuota, entregado: libre ? 0 : f.cuota, producido: null, libre, nota: null, usuario: usuario?.nombre ?? '' }, hoy);
      toast({ texto: libre ? `${f.chofer}: día libre` : `${f.chofer} entregó ${formatearMonto(f.cuota)}`, icono: 'checkmark-circle' });
      void cargar();
    } catch (e) {
      void avisar({ titulo: 'No se pudo guardar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  function menu(f: FilaDelDia) {
    opciones(`${f.chofer} · ${f.placa}`, [
      { icono: 'create', texto: f.entrega ? 'Corregir entrega' : 'Registrar entrega', onPress: () => abrir(f) },
      { icono: 'checkmark-done', texto: 'Entregó lo pactado', onPress: () => void registrarRapido(f, false) },
      { icono: 'bed', texto: 'Día libre', detalle: 'No genera deuda', onPress: () => void registrarRapido(f, true) },
      { icono: 'person', texto: 'Ver cuenta del chofer', onPress: () => router.push(`/chofer/${f.conductor_id}`) },
    ]);
  }

  async function libresPendientes() {
    const n = filas?.filter((f) => !f.entrega).length ?? 0;
    const ok = await confirmar({
      titulo: `¿Marcar ${n} como día libre?`,
      mensaje: `Los choferes que no entregaron el ${tituloDia(fecha, hoy).toLowerCase()} quedan con día libre: no se les suma deuda (RP-02). Puedes corregirlo después.`,
      icono: 'bed-outline',
      textoAceptar: 'Marcar libres',
    });
    if (!ok) return;
    await marcarLibresPendientes(db, fecha, usuario?.nombre ?? '', hoy);
    toast({ texto: `${n} marcados como día libre`, icono: 'bed' });
    void cargar();
  }

  const registradas = filas?.filter((f) => f.entrega) ?? [];
  const pendientes = filas?.filter((f) => !f.entrega) ?? [];
  const visibles = filtro === 'pendientes' ? pendientes : filtro === 'registradas' ? registradas : (filas ?? []);
  const trabajadas = registradas.filter((f) => !f.entrega!.libre);
  const pactado = trabajadas.reduce((s, f) => s + f.entrega!.pactado, 0);
  const entregado = trabajadas.reduce((s, f) => s + f.entrega!.entregado, 0);

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Entrega del día" subtitulo={tituloDia(fecha, hoy)} onAtras={router.canGoBack() ? () => router.back() : undefined} />}
      barra="entrega"
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={pal.acento}
        />
      }
    >
      <Aparece>
        <Hoja relleno={espacios.l} curva className="gap-m">
          <SelectorFecha etiqueta="Día" valor={fecha} onCambiar={(f) => f && setFecha(f)} maximo={hoy} minimo="2000-01-01" />
          <View className="flex-row gap-m">
            <Estadistica icono="flag" valor={m(pactado)} etiqueta="pactado" />
            <Estadistica icono="cash" valor={m(entregado)} etiqueta="entregado" oscuro />
          </View>
          <View className="h-px bg-linea" />
          <View className="flex-row gap-m">
            <Estadistica icono="trending-down" valor={m(Math.max(0, pactado - entregado))} etiqueta="diferencia" oscuro />
            <Estadistica icono="hourglass" valor={`${pendientes.length}`} etiqueta={pendientes.length === 1 ? 'pendiente' : 'pendientes'} />
          </View>
        </Hoja>
      </Aparece>

      {!filas ? (
        <Cargando />
      ) : filas.length === 0 ? (
        <Aviso
          titulo="Nadie trabaja este día"
          mensaje="Asigna choferes a tus vehículos para registrar sus entregas."
          imagen={imagenes.vacios.entregas}
          accion={puede('flota') ? 'Asignar chofer' : undefined}
          iconoAccion="person-add"
          onAccion={() => router.push('/asignar')}
        />
      ) : (
        <Aparece indice={1} className="gap-m">
          <TituloSeccion titulo="Choferes del día" subtitulo="Desliza para marcar completa o día libre" />
          <Chips
            opciones={[
              { valor: 'todas', texto: 'Todas', contador: filas.length },
              { valor: 'pendientes', texto: 'Pendientes', contador: pendientes.length },
              { valor: 'registradas', texto: 'Registradas', contador: registradas.length },
            ]}
            valor={filtro}
            onCambiar={setFiltro}
            etiqueta="Filtrar"
          />
          {visibles.length === 0 ? (
            <Aviso titulo={filtro === 'pendientes' ? 'Todo registrado' : 'Nada registrado aún'} mensaje={filtro === 'pendientes' ? 'Ya están todas las entregas del día.' : 'Toca un chofer para registrar su entrega.'} imagen={imagenes.vacios.entregas} />
          ) : (
            <Hoja relleno={espacios.m}>
              {visibles.map((f, i) => (
                <View key={f.id}>
                  {i > 0 ? <Separador /> : null}
                  <FilaDeslizable
                    acciones={[
                      { texto: 'Completa', icono: 'checkmark-done', color: pal.exito, onPress: () => void registrarRapido(f, false) },
                      { texto: 'Libre', icono: 'bed', color: pal.acento, onPress: () => void registrarRapido(f, true) },
                    ]}
                  >
                    <FilaDelDiaItem fila={f} oculto={ocultarMontos} onPress={() => abrir(f)} onMenu={() => menu(f)} />
                  </FilaDeslizable>
                </View>
              ))}
            </Hoja>
          )}
          {pendientes.length ? <BotonDegradado variante="contorno" texto={`Marcar ${pendientes.length} pendientes como día libre`} icono="bed-outline" onPress={libresPendientes} /> : null}
        </Aparece>
      )}
    </Pantalla>
  );
}
